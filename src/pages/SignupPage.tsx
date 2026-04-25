import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthPageShell } from '../components/AuthPageShell'
import { useAuth } from '../hooks/useAuth'

export function SignupPage() {
  const { signup, error } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const canSubmit = useMemo(
    () =>
      username.trim().length >= 3 &&
      email.trim().length > 0 &&
      password.trim().length >= 8,
    [username, email, password]
  )

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit || submitting) return
    setSubmitting(true)
    const ok = await signup({ username, email, password })
    setSubmitting(false)
    if (ok) {
      navigate('/login', { replace: true })
    }
  }

  return (
    <AuthPageShell>
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Create account</h1>
        <p className="auth-lead">Use a username, email, and password to register.</p>
        <label htmlFor="signup-username">Username</label>
        <input
          id="signup-username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="fitness_user"
        />
        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />
        <label htmlFor="signup-password">Password</label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="At least 8 characters"
        />
        {error ? <p className="auth-error">{error}</p> : null}
        <button className="btn auth-btn" type="submit" disabled={!canSubmit || submitting}>
          {submitting ? 'Creating...' : 'Sign up'}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </AuthPageShell>
  )
}
