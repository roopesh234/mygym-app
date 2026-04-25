import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../lib/authApi'
import {
  AuthContext,
  TOKEN_KEY,
  USER_KEY,
  type AuthContextValue,
  type AuthUser,
  type LoginInput,
  type SignupInput,
} from './authStore'

function readStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: string }).message
    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }
  return 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser())
  const [loading, setLoading] = useState<boolean>(() => Boolean(localStorage.getItem(TOKEN_KEY)))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      return
    }

    let mounted = true
    authApi
      .me(token)
      .then((response) => {
        if (!mounted) return
        setUser(response.user)
        localStorage.setItem(USER_KEY, JSON.stringify(response.user))
      })
      .catch(() => {
        if (!mounted) return
        setToken(null)
        setUser(null)
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
      })
      .finally(() => {
        if (mounted) {
          setLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, [token])

  const login = useCallback(async (input: LoginInput) => {
    setError(null)
    try {
      const response = await authApi.login(input)
      setToken(response.token)
      setUser(response.user)
      localStorage.setItem(TOKEN_KEY, response.token)
      localStorage.setItem(USER_KEY, JSON.stringify(response.user))
      return true
    } catch (err) {
      setError(getErrorMessage(err))
      return false
    }
  }, [])

  const signup = useCallback(async (input: SignupInput) => {
    setError(null)
    try {
      await authApi.signup(input)
      return true
    } catch (err) {
      setError(getErrorMessage(err))
      return false
    }
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    setError(null)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, loading, error, login, signup, logout }),
    [error, loading, login, logout, signup, token, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
