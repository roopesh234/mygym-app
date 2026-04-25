/**
 * MY-G-YM — Vite config. React plugin; `dist` is the Capacitor `webDir`.
 */
import { defineConfig } from 'vite'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const prodBase = env.VITE_PUBLIC_BASE_URL || '/'

  return {
    plugins: [react()],
    // In production, emit asset URLs for the configured public app URL.
    base: mode === 'production' ? prodBase : '/',
    server: {
      host: true,
      port: 5173,
      proxy: {
        // Forward all /api/* methods (GET/POST/PUT) to the Express API; log proxy errors in dev.
        '/api': {
          target: 'http://127.0.0.1:8787',
          changeOrigin: true,
          configure(proxy) {
            proxy.on('error', (err) => {
              console.error('[vite proxy /api → 8787]', err.message)
            })
            // Ensure auth reaches Express (some clients send lowercase `authorization`).
            proxy.on('proxyReq', (proxyReq, req) => {
              const h = req.headers
              const auth = h.authorization ?? h.Authorization
              if (typeof auth === 'string' && auth.length > 0) {
                proxyReq.setHeader('Authorization', auth)
              }
            })
          },
        },
      },
    },
  }
})
