type AuthUser = {
  id: string
  username: string
  email: string
}

type ApiError = {
  error?: string
}

import { apiUrl } from './apiBase'

async function parseJson<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    const bodyPreview = (await res.text()).slice(0, 120)
    throw new Error(
      `Auth API returned non-JSON response (${res.status}). Check backend/proxy. ${bodyPreview}`
    )
  }

  const data = (await res.json()) as T | ApiError
  if (!res.ok) {
    const message = 'error' in (data as ApiError) ? (data as ApiError).error : undefined
    throw new Error(message || 'Request failed')
  }
  return data as T
}

export const authApi = {
  signup(input: { username: string; email: string; password: string }) {
    return fetch(apiUrl('/api/auth/register'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }).then((res) => parseJson<{ user: AuthUser }>(res))
  },
  login(input: { email: string; password: string }) {
    return fetch(apiUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    }).then((res) => parseJson<{ token: string; user: AuthUser }>(res))
  },
  me(token: string) {
    return fetch(apiUrl('/api/auth/me'), {
      headers: { authorization: `Bearer ${token}` },
    }).then((res) => parseJson<{ user: AuthUser }>(res))
  },
}
