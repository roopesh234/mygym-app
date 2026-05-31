/**
 * MY-G-YM — local OpenAI proxy. Keeps the API key off the client.
 * Run with: node server/ai.mjs (or npm run dev which starts this + Vite)
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import dotenv from 'dotenv'
import cors from 'cors'
import express from 'express'
import OpenAI from 'openai'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import {
  addWeightEntry,
  createUser,
  findUserByEmail,
  findUserById,
  getDbMode,
  getFitnessProfile,
  initDb,
  listWeightEntries,
  deleteWeightEntry,
  updateWeightEntry,
  upsertFitnessProfile,
} from './db.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const envPath = path.join(__dirname, '..', '.env')
const envResult = dotenv.config({ path: envPath })
if (envResult.error) {
  if (envResult.error.code !== 'ENOENT') {
    console.warn('[my-g-ym] Failed to load .env file:', envResult.error.message)
  }
} else {
  console.log(`[my-g-ym] Loaded env from: ${envPath}`)
}

function stripBom(input) {
  if (input.charCodeAt(0) === 0xfeff) {
    return input.slice(1)
  }
  return input
}

function unquoteValue(value) {
  const trimmed = value.trim()
  if (trimmed.length < 2) {
    return trimmed
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function readEnvFileText(filePath) {
  if (!fs.existsSync(filePath)) {
    return { exists: false, text: '' }
  }
  return { exists: true, text: fs.readFileSync(filePath, 'utf8') }
}

function findOpenAiKeyInEnvText(text) {
  const clean = stripBom(String(text).replaceAll('\r\n', '\n'))
  const lines = clean.split('\n')
  for (const line of lines) {
    const normalized = line.trim()
    if (!normalized || normalized.startsWith('#')) {
      continue
    }
    const match = normalized.match(
      /^(?:export\s+)?(OPENAI_API_KEY|OPENAI_KEY)\s*=\s*(.*)$/i
    )
    if (!match) {
      continue
    }
    const value = unquoteValue(match[2] ?? '')
    if (value) {
      return { name: match[1], value }
    }
  }
  return null
}

function loadOpenAiKey() {
  const rawOpenAiApi = process.env.OPENAI_API_KEY
  const rawOpenAi = process.env.OPENAI_KEY

  const fromProcess = rawOpenAiApi?.trim() || rawOpenAi?.trim()
  if (fromProcess) {
    return {
      key: fromProcess,
      source: rawOpenAiApi?.trim() ? 'process.OPENAI_API_KEY' : 'process.OPENAI_KEY',
    }
  }

  const { exists, text } = readEnvFileText(envPath)
  if (!exists) {
    return { key: '', source: 'missing' }
  }

  const fromFile = findOpenAiKeyInEnvText(text)
  if (fromFile?.value) {
    if (Object.prototype.hasOwnProperty.call(process.env, 'OPENAI_API_KEY') && !rawOpenAiApi?.trim()) {
      console.warn(
        '[my-g-ym] Ignoring empty process.env.OPENAI_API_KEY and using value from .env file instead.'
      )
    }
    process.env.OPENAI_API_KEY = fromFile.value
    return { key: fromFile.value, source: `file(.env:${fromFile.name})` }
  }

  return { key: '', source: 'missing' }
}

const openAiResolved = loadOpenAiKey()
const openAiKeyMeta = (() => {
  const { exists, text } = readEnvFileText(envPath)
  if (!exists) {
    return { envFile: envPath, envFileExists: false, hasOpenAiLine: false, keyLength: 0 }
  }
  const keyLine = findOpenAiKeyInEnvText(text)
  return {
    envFile: envPath,
    envFileExists: true,
    hasOpenAiLine: /^\s*OPENAI_(API_)?KEY\s*=/m.test(
      stripBom(String(text).replaceAll('\r\n', '\n'))
    ),
    keyLength: openAiResolved.key.length,
  }
})()

if (!openAiResolved.key) {
  console.warn(
    '[my-g-ym] OpenAI key missing. Set OPENAI_API_KEY in the project root `.env` (not `.env.txt`), then restart `npm run dev`.'
  )
  if (openAiKeyMeta.envFileExists) {
    console.warn(
      `[my-g-ym] .env file present at: ${openAiKeyMeta.envFile} (line detected: ${String(
        openAiKeyMeta.hasOpenAiLine
      )})`
    )
  }
}
const app = express()
app.use(
  cors({
    origin: true,
  })
)
app.use(express.json({ limit: '200kb' }))

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d'

const openAiApiKey = openAiResolved.key
const openai = openAiApiKey ? new OpenAI({ apiKey: openAiApiKey }) : null

const registerSchema = z.object({
  username: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
})

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
})

const fitnessProfileSchema = z.object({
  updatedAt: z.string(),
  gender: z.enum(['male', 'female']),
  age: z.number(),
  weight: z.number(),
  height: z.number(),
  calories: z.number(),
  activity: z.number(),
  targetWeight: z.number(),
  timelineMonths: z.number(),
  bmi: z.number(),
  bmiCategory: z.string(),
  tdee: z.number(),
  caloricDelta: z.number(),
  kgPerMonth: z.number(),
})

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

function getBearerToken(req) {
  const header = req.header('authorization') ?? ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  return match?.[1]
}

async function getAuthUser(req, res) {
  const token = getBearerToken(req)
  if (!token) {
    res.status(401).json({ error: 'Missing token' })
    return null
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    const id = typeof decoded?.id === 'string' ? decoded.id : null
    if (!id) {
      res.status(401).json({ error: 'Invalid token' })
      return null
    }
    const user = await findUserById(id)
    if (!user) {
      res.status(401).json({ error: 'User not found' })
      return null
    }
    return { id: user.id, username: user.username, email: user.email }
  } catch {
    res.status(401).json({ error: 'Invalid token' })
    return null
  }
}

async function handleRegister(req, res) {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }

  const { username, email, password } = parsed.data

  try {
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await createUser({
      id: randomUUID(),
      username,
      email,
      passwordHash,
    })
    return res.status(201).json({ user })
  } catch {
    return res.status(409).json({ error: 'Username or email already exists' })
  }
}

app.post('/api/auth/register', handleRegister)
app.post('/api/auth/signup', handleRegister)

async function handleLogin(req, res) {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }

  const { email, password } = parsed.data

  const row = await findUserByEmail(email)
  if (!row) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const ok = await bcrypt.compare(password, row.password)
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const token = signToken({
    id: row.id,
    email: row.email,
    username: row.username,
  })
  return res.json({
    token,
    user: { id: row.id, username: row.username, email: row.email },
  })
}

app.post('/api/auth/login', handleLogin)
app.post('/api/auth/signin', handleLogin)

app.get('/api/auth/me', async (req, res) => {
  const token = getBearerToken(req)
  if (!token) {
    return res.status(401).json({ error: 'Missing token' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    const email = decoded?.email
    if (typeof email !== 'string') {
      return res.status(401).json({ error: 'Invalid token' })
    }

    const user = await findUserByEmail(email)
    if (!user) {
      return res.status(401).json({ error: 'User not found' })
    }
    return res.json({ user: { id: user.id, username: user.username, email: user.email } })
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
})

function readOptionalIntQuery(v) {
  if (v == null || v === '' || (Array.isArray(v) && v[0] == null)) {
    return undefined
  }
  const s = Array.isArray(v) ? v[0] : v
  const n = Number.parseInt(String(s), 10)
  return Number.isFinite(n) ? n : undefined
}

function readOptionalNumberQuery(v) {
  if (v == null || v === '' || (Array.isArray(v) && v[0] == null)) {
    return undefined
  }
  const s = Array.isArray(v) ? v[0] : v
  const n = Number(s)
  return Number.isFinite(n) ? n : undefined
}

const weightUpdateBody = z.object({
  weightKg: z.coerce.number().min(20).max(400),
  loggedAt: z.string().min(1),
  note: z.string().max(500),
})
const updateWeightByIdBody = z.object({
  id: z.string().min(1).max(64),
  weightKg: z.coerce.number().min(20).max(400),
  loggedAt: z.string().min(1),
  note: z.string().max(500),
})
const deleteWeightByIdBody = z.object({ id: z.string().min(1).max(64) })

async function applyWeightUpdate(user, entryId, data, res) {
  const d = new Date(data.loggedAt)
  if (Number.isNaN(d.getTime())) {
    return res.status(400).json({ error: 'Invalid loggedAt' })
  }
  const entry = await updateWeightEntry(user.id, entryId, {
    weightKg: data.weightKg,
    loggedAt: d.toISOString(),
    note: data.note.trim() || null,
  })
  if (!entry) {
    return res.status(404).json({ error: 'Entry not found' })
  }
  return res.json({ entry })
}

// Mount these on `app` (not a nested router) so POST to /api/weight/update|delete always matches; some Express setups 404 for `router.post` on subpaths.
app.post('/api/weight/update', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const parsed = updateWeightByIdBody.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }
  const { id, ...data } = parsed.data
  return applyWeightUpdate(user, id, data, res)
})

app.post('/api/weight/delete', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const parsed = deleteWeightByIdBody.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }
  const ok = await deleteWeightEntry(user.id, parsed.data.id)
  if (!ok) {
    return res.status(404).json({ error: 'Entry not found' })
  }
  return res.json({ ok: true })
})

const weightRouter = express.Router()
weightRouter.get('/', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const from = typeof req.query.from === 'string' ? req.query.from : undefined
  const to = typeof req.query.to === 'string' ? req.query.to : undefined
  const q = typeof req.query.q === 'string' ? req.query.q : undefined
  const minKg = readOptionalNumberQuery(req.query.minKg)
  const maxKg = readOptionalNumberQuery(req.query.maxKg)
  const limit = readOptionalIntQuery(req.query.limit)
  const entries = await listWeightEntries(user.id, {
    from,
    to,
    minKg,
    maxKg,
    q,
    limit,
  })
  return res.json({ entries })
})

weightRouter.post('/', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const bodySchema = z.object({
    weightKg: z.coerce.number().min(20).max(400),
    loggedAt: z.string().optional(),
    note: z.string().max(500).optional(),
  })
  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }
  const { weightKg, loggedAt, note } = parsed.data
  let at = new Date()
  if (loggedAt) {
    const d = new Date(loggedAt)
    if (Number.isNaN(d.getTime())) {
      return res.status(400).json({ error: 'Invalid loggedAt' })
    }
    at = d
  }
  const entry = await addWeightEntry(user.id, {
    id: randomUUID(),
    weightKg,
    loggedAt: at.toISOString(),
    note: note?.trim() || undefined,
  })
  return res.status(201).json({ entry })
})

weightRouter.put('/:id', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const parsed = weightUpdateBody.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' })
  }
  return applyWeightUpdate(user, req.params.id, parsed.data, res)
})

app.use('/api/weight', weightRouter)

app.get('/api/fitness-profile', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const data = await getFitnessProfile(user.id)
  return res.json({ profile: data?.profile ?? null })
})

app.put('/api/fitness-profile', async (req, res) => {
  const user = await getAuthUser(req, res)
  if (!user) {
    return
  }
  const parsed = fitnessProfileSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid profile' })
  }
  const saved = await upsertFitnessProfile(user.id, parsed.data)
  return res.json({ profile: saved })
})

app.post('/api/ai/suggest', async (req, res) => {
  if (!openai) {
    return res.status(503).json({
      error:
        'OpenAI is not configured. Set OPENAI_API_KEY in a .env file in the project root and restart the dev server.',
    })
  }
  const { system, user } = req.body ?? {}
  if (typeof system !== 'string' || typeof user !== 'string') {
    return res
      .status(400)
      .json({ error: 'Expected JSON body: { system: string, user: string }' })
  }
  if (system.length > 12000 || user.length > 20000) {
    return res.status(400).json({ error: 'Payload too large' })
  }
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      max_tokens: 2500,
    })
    const text = completion.choices[0]?.message?.content?.trim() ?? ''
    return res.json({ text })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'OpenAI request failed'
    return res.status(500).json({ error: message })
  }
})

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasKey: Boolean(openAiApiKey),
    hasDb: true,
    dbMode: getDbMode(),
    openAi: {
      source: openAiResolved.source,
      envFileExists: openAiKeyMeta.envFileExists,
      hasOpenAiLine: openAiKeyMeta.hasOpenAiLine,
      keyLength: openAiKeyMeta.keyLength,
    },
  })
})

const port = Number(process.env.PORT || process.env.AI_SERVER_PORT) || 8787
initDb()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(
        `[my-g-ym] API server http://127.0.0.1:${port} (db: ${getDbMode()}${
          openAiApiKey ? `, openai: ok` : `, openai: missing`
        })`
      )
    })
  })
  .catch(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(
        `[my-g-ym] API server http://127.0.0.1:${port} (db: file${
          openAiApiKey ? `, openai: ok` : `, openai: missing`
        })`
      )
    })
  })
