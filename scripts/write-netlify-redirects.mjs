/**
 * Writes dist/_redirects for Netlify:
 * 1. Proxy /api/* to the deployed backend (when NETLIFY_API_PROXY_URL or VITE_API_BASE is set)
 * 2. SPA fallback for client-side routes
 */
import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const apiBase = String(
  process.env.NETLIFY_API_PROXY_URL || process.env.VITE_API_BASE || ''
).replace(/\/+$/, '')

const lines = []
if (apiBase) {
  lines.push(`/api/*  ${apiBase}/api/:splat  200`)
}
lines.push('/*  /index.html  200')

fs.writeFileSync(path.join(distDir, '_redirects'), `${lines.join('\n')}\n`)

if (apiBase) {
  console.log(`[netlify] /api/* → ${apiBase}/api/* (proxy)`)
} else {
  console.warn(
    '[netlify] No API URL at build time — login will fail on Netlify until you set NETLIFY_API_PROXY_URL (recommended) or VITE_API_BASE in Netlify env vars and redeploy.'
  )
}
