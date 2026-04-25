import type { FitnessProfile } from '../context/fitnessTypes'
import { apiUrl } from './apiBase'

async function parseJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    const text = (await res.text()).slice(0, 200)
    throw new Error(`Request failed (${res.status}): ${text}`)
  }
  return res.json() as Promise<T>
}

export async function fetchServerFitnessProfile(token: string) {
  const r = await fetch(apiUrl('/api/fitness-profile'), {
    headers: { authorization: `Bearer ${token}` },
  })
  if (!r.ok) {
    throw new Error('Failed to load saved BMI profile')
  }
  return parseJson<{ profile: FitnessProfile | null }>(r)
}

export async function saveServerFitnessProfile(
  token: string,
  profile: FitnessProfile
) {
  const r = await fetch(apiUrl('/api/fitness-profile'), {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profile),
  })
  if (!r.ok) {
    const err = (await r.json().catch(() => ({}))) as { error?: string }
    throw new Error(err.error || 'Failed to save BMI profile')
  }
  return parseJson<{ profile: FitnessProfile }>(r)
}
