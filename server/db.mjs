import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const { Pool } = pg

const connectionString =
  process.env.DATABASE_URL ?? 'postgresql://postgres:1234@localhost:5432/mygym'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dataDir = path.join(__dirname, 'data')
const usersFile = path.join(dataDir, 'users.json')
const weightFile = path.join(dataDir, 'weight_entries.json')
const fitnessFile = path.join(dataDir, 'fitness_profiles.json')

let dbMode = 'postgres'
let pool = null

function nowIso() {
  return new Date().toISOString()
}

async function ensureUsersFile() {
  await fs.mkdir(dataDir, { recursive: true })
  try {
    await fs.access(usersFile)
  } catch {
    await fs.writeFile(usersFile, JSON.stringify({ users: [] }, null, 2), 'utf8')
  }
}

async function readUsers() {
  await ensureUsersFile()
  const raw = await fs.readFile(usersFile, 'utf8')
  const parsed = JSON.parse(raw)
  return Array.isArray(parsed.users) ? parsed.users : []
}

async function writeUsers(users) {
  await ensureUsersFile()
  await fs.writeFile(usersFile, JSON.stringify({ users }, null, 2), 'utf8')
}

async function ensureWeightFile() {
  await fs.mkdir(dataDir, { recursive: true })
  try {
    await fs.access(weightFile)
  } catch {
    await fs.writeFile(weightFile, JSON.stringify({ entries: [] }, null, 2), 'utf8')
  }
}

async function readWeightEntries() {
  await ensureWeightFile()
  const raw = await fs.readFile(weightFile, 'utf8')
  const parsed = JSON.parse(raw)
  return Array.isArray(parsed.entries) ? parsed.entries : []
}

async function writeWeightEntries(entries) {
  await ensureWeightFile()
  await fs.writeFile(weightFile, JSON.stringify({ entries }, null, 2), 'utf8')
}

async function ensureFitnessFile() {
  await fs.mkdir(dataDir, { recursive: true })
  try {
    await fs.access(fitnessFile)
  } catch {
    await fs.writeFile(
      fitnessFile,
      JSON.stringify({ profiles: {} }, null, 2),
      'utf8'
    )
  }
}

async function readFitnessFile() {
  await ensureFitnessFile()
  const raw = await fs.readFile(fitnessFile, 'utf8')
  const parsed = JSON.parse(raw)
  return parsed && typeof parsed.profiles === 'object' && parsed.profiles !== null
    ? parsed.profiles
    : {}
}

async function writeFitnessFile(profiles) {
  await ensureFitnessFile()
  await fs.writeFile(
    fitnessFile,
    JSON.stringify({ profiles }, null, 2),
    'utf8'
  )
}

export function getDbMode() {
  return dbMode
}

export async function initDb() {
  const candidatePool = new Pool({ connectionString })
  try {
    await candidatePool.query(`
      create extension if not exists pgcrypto;
      create table if not exists users (
        id uuid primary key default gen_random_uuid(),
        username varchar(64) not null unique,
        email varchar(255) not null unique,
        password varchar(255) not null,
        created_at timestamptz not null default now()
      );
      create table if not exists weight_entries (
        id uuid primary key default gen_random_uuid(),
        user_id uuid not null references users(id) on delete cascade,
        weight_kg numeric(6, 2) not null,
        logged_at timestamptz not null default now(),
        note text,
        created_at timestamptz not null default now()
      );
      create index if not exists weight_entries_user_logged_idx
        on weight_entries (user_id, logged_at desc);
      create table if not exists user_fitness_profiles (
        user_id uuid primary key references users(id) on delete cascade,
        profile jsonb not null,
        updated_at timestamptz not null default now()
      );
    `)
    pool = candidatePool
    dbMode = 'postgres'
  } catch (error) {
    await candidatePool.end().catch(() => {})
    dbMode = 'file'
    await ensureUsersFile()
    await ensureWeightFile()
    await ensureFitnessFile()
    console.warn('[my-g-ym] PostgreSQL unavailable; using file DB fallback.')
    console.warn(`[my-g-ym] Fallback file: ${usersFile}`)
    if (error instanceof Error) {
      console.warn(`[my-g-ym] PostgreSQL error: ${error.message}`)
    }
  }
}

export async function createUser({ username, email, passwordHash, id }) {
  const normalizedEmail = email.toLowerCase()

  if (dbMode === 'postgres' && pool) {
    const inserted = await pool.query(
      `insert into users (id, username, email, password)
       values ($1, $2, $3, $4)
       returning id, username, email, created_at as "createdAt"`,
      [id, username, normalizedEmail, passwordHash]
    )
    return inserted.rows[0]
  }

  const users = await readUsers()
  const exists = users.find(
    (user) =>
      user.username.toLowerCase() === username.toLowerCase() ||
      user.email.toLowerCase() === normalizedEmail
  )
  if (exists) {
    throw new Error('USER_EXISTS')
  }

  const newUser = {
    id,
    username,
    email: normalizedEmail,
    password: passwordHash,
    createdAt: nowIso(),
  }
  users.push(newUser)
  await writeUsers(users)
  return {
    id: newUser.id,
    username: newUser.username,
    email: newUser.email,
    createdAt: newUser.createdAt,
  }
}

export async function findUserById(id) {
  if (dbMode === 'postgres' && pool) {
    const found = await pool.query(
      `select id, username, email, password
       from users
       where id = $1
       limit 1`,
      [id]
    )
    return found.rows[0] || null
  }

  const users = await readUsers()
  return users.find((user) => user.id === id) || null
}

export async function findUserByEmail(email) {
  const normalizedEmail = email.toLowerCase()

  if (dbMode === 'postgres' && pool) {
    const found = await pool.query(
      `select id, username, email, password
       from users
       where lower(email) = lower($1)
       limit 1`,
      [normalizedEmail]
    )
    return found.rows[0] || null
  }

  const users = await readUsers()
  return users.find((user) => user.email.toLowerCase() === normalizedEmail) || null
}

export async function addWeightEntry(userId, { id, weightKg, loggedAt, note }) {
  if (dbMode === 'postgres' && pool) {
    const inserted = await pool.query(
      `insert into weight_entries (id, user_id, weight_kg, logged_at, note)
       values ($1, $2, $3, $4, $5)
       returning id, weight_kg as "weightKg", logged_at as "loggedAt", note, created_at as "createdAt"`,
      [id, userId, weightKg, loggedAt, note ?? null]
    )
    return inserted.rows[0]
  }

  const entries = await readWeightEntries()
  const row = {
    id,
    userId,
    weightKg,
    loggedAt: typeof loggedAt === 'string' ? loggedAt : new Date(loggedAt).toISOString(),
    note: note ?? null,
    createdAt: nowIso(),
  }
  entries.push(row)
  await writeWeightEntries(entries)
  return {
    id: row.id,
    weightKg: row.weightKg,
    loggedAt: row.loggedAt,
    note: row.note,
    createdAt: row.createdAt,
  }
}

export async function getFitnessProfile(userId) {
  if (dbMode === 'postgres' && pool) {
    const r = await pool.query(
      `select profile from user_fitness_profiles where user_id = $1 limit 1`,
      [userId]
    )
    const row = r.rows[0]
    if (!row?.profile) {
      return null
    }
    return { profile: row.profile }
  }
  const profiles = await readFitnessFile()
  const p = profiles[userId]
  if (!p) {
    return null
  }
  return { profile: p }
}

export async function upsertFitnessProfile(userId, profile) {
  const withMeta = { ...profile, updatedAt: profile.updatedAt || nowIso() }
  if (dbMode === 'postgres' && pool) {
    await pool.query(
      `insert into user_fitness_profiles (user_id, profile, updated_at)
       values ($1, $2::jsonb, now())
       on conflict (user_id) do update
       set profile = excluded.profile, updated_at = now()`,
      [userId, JSON.stringify(withMeta)]
    )
    return withMeta
  }
  const profiles = await readFitnessFile()
  profiles[userId] = withMeta
  await writeFitnessFile(profiles)
  return withMeta
}

export async function updateWeightEntry(userId, entryId, { weightKg, loggedAt, note }) {
  if (dbMode === 'postgres' && pool) {
    const u =
      note === undefined
        ? await pool.query(
            `update weight_entries
             set weight_kg = $1, logged_at = $2
             where id = $3 and user_id = $4
             returning id, weight_kg as "weightKg", logged_at as "loggedAt", note, created_at as "createdAt"`,
            [weightKg, loggedAt, entryId, userId]
          )
        : await pool.query(
            `update weight_entries
             set weight_kg = $1, logged_at = $2, note = $3
             where id = $4 and user_id = $5
             returning id, weight_kg as "weightKg", logged_at as "loggedAt", note, created_at as "createdAt"`,
            [weightKg, loggedAt, note, entryId, userId]
          )
    return u.rows[0] ?? null
  }
  const entries = await readWeightEntries()
  const i = entries.findIndex((e) => e.id === entryId && e.userId === userId)
  if (i < 0) {
    return null
  }
  const logged =
    typeof loggedAt === 'string' ? loggedAt : new Date(loggedAt).toISOString()
  entries[i] = {
    ...entries[i],
    weightKg,
    loggedAt: logged,
    note: note === undefined ? entries[i].note : note,
  }
  await writeWeightEntries(entries)
  return {
    id: entries[i].id,
    weightKg: entries[i].weightKg,
    loggedAt: entries[i].loggedAt,
    note: entries[i].note,
    createdAt: entries[i].createdAt,
  }
}

export async function deleteWeightEntry(userId, entryId) {
  if (dbMode === 'postgres' && pool) {
    const r = await pool.query(
      `delete from weight_entries
       where id = $1 and user_id = $2`,
      [entryId, userId]
    )
    return (r.rowCount ?? 0) > 0
  }
  const entries = await readWeightEntries()
  const next = entries.filter((e) => !(e.id === entryId && e.userId === userId))
  if (next.length === entries.length) {
    return false
  }
  await writeWeightEntries(next)
  return true
}

function parseNumOpt(v) {
  if (v == null) {
    return null
  }
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export async function listWeightEntries(
  userId,
  { from, to, minKg, maxKg, q, limit = 200 } = {}
) {
  const lim = Math.min(Math.max(Number(limit) || 200, 1), 500)
  const minW = minKg == null ? null : parseNumOpt(minKg)
  const maxW = maxKg == null ? null : parseNumOpt(maxKg)
  const searchQ =
    typeof q === 'string' && q.trim().length > 0
      ? q.trim().toLowerCase()
      : null

  if (dbMode === 'postgres' && pool) {
    const params = [userId]
    let p = 2
    const clauses = ['user_id = $1']
    if (from) {
      clauses.push(`logged_at >= $${p}`)
      params.push(from)
      p += 1
    }
    if (to) {
      clauses.push(`logged_at <= $${p}`)
      params.push(to)
      p += 1
    }
    if (minW != null) {
      clauses.push(`weight_kg >= $${p}`)
      params.push(minW)
      p += 1
    }
    if (maxW != null) {
      clauses.push(`weight_kg <= $${p}`)
      params.push(maxW)
      p += 1
    }
    if (searchQ) {
      clauses.push(
        `position($${p} in lower(coalesce(note, ''))) > 0`
      )
      params.push(searchQ)
      p += 1
    }
    const limitP = p
    params.push(lim)
    const where = clauses.join(' and ')
    const qR = await pool.query(
      `select id, weight_kg as "weightKg", logged_at as "loggedAt", note, created_at as "createdAt"
       from weight_entries
       where ${where}
       order by logged_at asc
       limit $${limitP}`,
      params
    )
    return qR.rows
  }

  let entries = (await readWeightEntries()).filter((e) => e.userId === userId)
  if (from) {
    entries = entries.filter((e) => new Date(e.loggedAt) >= new Date(from))
  }
  if (to) {
    entries = entries.filter((e) => new Date(e.loggedAt) <= new Date(to))
  }
  if (minW != null) {
    entries = entries.filter((e) => e.weightKg >= minW)
  }
  if (maxW != null) {
    entries = entries.filter((e) => e.weightKg <= maxW)
  }
  if (searchQ) {
    entries = entries.filter((e) =>
      String(e.note ?? '')
        .toLowerCase()
        .includes(searchQ)
    )
  }
  entries.sort((a, b) => new Date(a.loggedAt) - new Date(b.loggedAt))
  return entries.slice(0, lim).map((e) => ({
    id: e.id,
    weightKg: e.weightKg,
    loggedAt: e.loggedAt,
    note: e.note,
    createdAt: e.createdAt,
  }))
}
