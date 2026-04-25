/**
 * Base URL for the Express API. Empty in local dev: same origin + Vite proxy → /api.
 * For static deploys, Capacitor, or a separate API host, set `VITE_API_BASE` (no trailing slash).
 */
export function getApiBase(): string {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE
      ? String(import.meta.env.VITE_API_BASE)
      : ''
  return raw.replace(/\/+$/, '')
}

/**
 * Build an API path. `suffix` should start with `/` (e.g. `/api/weight`).
 */
export function apiUrl(suffix: string): string {
  const base = getApiBase()
  const path = suffix.startsWith('/') ? suffix : `/${suffix}`
  if (!base) {
    return path
  }
  return `${base}${path}`
}
