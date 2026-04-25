/**
 * MY-G-YM — calculator profile: localStorage + per-user server sync when logged in.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  fetchServerFitnessProfile,
  saveServerFitnessProfile,
} from '../lib/fitnessProfileApi'
import { FitnessContext } from './fitnessContextValue'
import { FITNESS_STORAGE_KEY, type FitnessProfile } from './fitnessTypes'

function readStored(): FitnessProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(FITNESS_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as FitnessProfile
  } catch {
    return null
  }
}

function writeStored(p: FitnessProfile | null) {
  if (typeof window === 'undefined') return
  if (p) localStorage.setItem(FITNESS_STORAGE_KEY, JSON.stringify(p))
  else localStorage.removeItem(FITNESS_STORAGE_KEY)
}

export function FitnessProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const [profile, setProfileState] = useState<FitnessProfile | null>(() =>
    readStored()
  )

  useEffect(() => {
    if (!token) {
      setProfileState(readStored())
      return
    }

    let cancelled = false
    void (async () => {
      try {
        const { profile: serverProfile } = await fetchServerFitnessProfile(token)
        if (cancelled) {
          return
        }
        if (serverProfile) {
          setProfileState(serverProfile)
          writeStored(serverProfile)
          return
        }
        const local = readStored()
        if (local) {
          const { profile: saved } = await saveServerFitnessProfile(
            token,
            local
          )
          if (!cancelled) {
            setProfileState(saved)
            writeStored(saved)
          }
        }
      } catch {
        if (!cancelled) {
          setProfileState(readStored())
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [token])

  const setProfile = useCallback(
    (p: FitnessProfile) => {
      setProfileState(p)
      writeStored(p)
      if (token) {
        void saveServerFitnessProfile(token, p).catch(() => {
          // offline / server error — local copy still valid
        })
      }
    },
    [token]
  )

  const clearProfile = useCallback(() => {
    setProfileState(null)
    writeStored(null)
  }, [])

  const value = useMemo(
    () => ({ profile, setProfile, clearProfile }),
    [profile, setProfile, clearProfile]
  )

  return (
    <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>
  )
}
