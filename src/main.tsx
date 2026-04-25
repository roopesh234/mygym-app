/**
 * MY-G-YM — Vite + React 19 entry.
 * Mounts `<App />` in StrictMode.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext'
import { FitnessProvider } from './context/FitnessContext'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <FitnessProvider>
        <App />
      </FitnessProvider>
    </AuthProvider>
  </StrictMode>
)
