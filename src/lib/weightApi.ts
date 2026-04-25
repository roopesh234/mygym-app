import { apiUrl } from './apiBase'

export type WeightEntry = {
  id: string
  weightKg: number
  loggedAt: string
  note: string | null
  createdAt: string
}

type ApiError = { error?: string }

async function parseJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    const text = (await res.text()).slice(0, 200)
    throw new Error(
      res.status === 401
        ? 'Sign in to track weight'
        : `Request failed (${res.status}): ${text}`
    )
  }
  const data = (await res.json()) as T | ApiError
  if (!res.ok) {
    const message =
      'error' in (data as ApiError) ? (data as ApiError).error : undefined
    if (res.status === 401) {
      throw new Error(
        message === 'Missing token' || message === 'Invalid token'
          ? 'Session expired or not signed in. Log in again and retry.'
          : (message || 'Not authorized. Sign in and try again.')
      )
    }
    throw new Error(message || 'Request failed')
  }
  return data as T
}

export async function fetchWeightEntries(token: string) {
  return parseJson<{ entries: WeightEntry[] }>(
    await fetch(apiUrl('/api/weight'), { headers: { authorization: `Bearer ${token}` } })
  )
}

export async function addWeightEntry(
  token: string,
  body: { weightKg: number; loggedAt?: string; note?: string }
) {
  return parseJson<{ entry: WeightEntry }>(
    await fetch(apiUrl('/api/weight'), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })
  )
}

export async function updateWeightEntry(
  token: string,
  entryId: string,
  body: { weightKg: number; loggedAt: string; note: string }
) {
  return parseJson<{ entry: WeightEntry }>(
    await fetch(apiUrl('/api/weight/update'), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: entryId, ...body }),
    })
  )
}

export async function removeWeightEntry(token: string, entryId: string) {
  return parseJson<{ ok: boolean }>(
    await fetch(apiUrl('/api/weight/delete'), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: entryId }),
    })
  )
}
