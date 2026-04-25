import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthPageShell } from '../components/AuthPageShell'
import { useAuth } from '../hooks/useAuth'

export function LoginPage() {
  const { token, login, error } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: { pathname?: string } } | undefined)?.from
    ?.pathname

  useEffect(() => {
    if (token) {
      navigate(redirectTo || '/', { replace: true })
    }
  }, [navigate, redirectTo, token])

  const canSubmit = useMemo(
    () => email.trim().length > 0 && password.trim().length > 0,
    [email, password]
  )

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit || submitting) return
    setSubmitting(true)
    const ok = await login({ email, password })
    setSubmitting(false)
    if (ok) {
      navigate(redirectTo || '/', { replace: true })
    }
  }

  return (
    <AuthPageShell>
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Login</h1>
        <p className="auth-lead">Sign in with your email and password.</p>
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Your password"
        />
        {error ? <p className="auth-error">{error}</p> : null}
        <button className="btn auth-btn" type="submit" disabled={!canSubmit || submitting}>
          {submitting ? 'Signing in...' : 'Login'}
        </button>
        <p className="auth-switch">
          New user? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </AuthPageShell>
  )
}
