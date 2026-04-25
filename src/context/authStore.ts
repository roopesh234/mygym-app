import { createContext } from 'react'

export type AuthUser = {
  id: string
  username: string
  email: string
}

export type LoginInput = {
  email: string
  password: string
}

export type SignupInput = {
  username: string
  email: string
  password: string
}

export type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  error: string | null
  login: (input: LoginInput) => Promise<boolean>
  signup: (input: SignupInput) => Promise<boolean>
  logout: () => void
}

export const TOKEN_KEY = 'mygym.auth.token'
export const USER_KEY = 'mygym.auth.user'

export const AuthContext = createContext<AuthContextValue | null>(null)
