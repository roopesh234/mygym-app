/**
 * MY-G-YM — calls `/api/ai/suggest` (Vite dev proxy) or `VITE_API_BASE` in prod / mobile.
 */
import { apiUrl } from '../lib/apiBase'

export type AiSuggestBody = {
  system: string
  user: string
}

export async function fetchAiSuggest(body: AiSuggestBody): Promise<string> {
  const url = apiUrl('/api/ai/suggest')
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data: unknown = await r.json().catch(() => ({}))
  if (!r.ok) {
    const err =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error: string }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${r.status})`
    throw new Error(err)
  }
  if (
    typeof data === 'object' &&
    data !== null &&
    'text' in data &&
    typeof (data as { text: string }).text === 'string'
  ) {
    return (data as { text: string }).text
  }
  throw new Error('Invalid response from AI server')
}

export async function checkAiHealth(): Promise<{
  ok: boolean
  hasKey: boolean
}> {
  const url = apiUrl('/api/health')
  try {
    const r = await fetch(url)
    if (!r.ok) return { ok: false, hasKey: false }
    const d = (await r.json()) as { ok?: boolean; hasKey?: boolean }
    return { ok: Boolean(d.ok), hasKey: Boolean(d.hasKey) }
  } catch {
    return { ok: false, hasKey: false }
  }
}
