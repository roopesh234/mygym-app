/**
 * MY-G-YM — Capacitor native shell: `appId`, `appName`, `webDir: dist`.
 * Add platforms once: `npx cap add android` / `ios`; ship with `npm run mobile:sync`.
 */
import type { CapacitorConfig } from '@capacitor/core'

const config: CapacitorConfig = {
  appId: 'com.mygym.app',
  appName: 'MY-G-YM',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
}

export default config
