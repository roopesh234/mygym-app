import type { ReactNode } from 'react'
import { AuthBrandTyping } from './AuthBrandTyping'
import { AuthGymBackdrop } from './AuthGymBackdrop'

type Props = { children: ReactNode }

/**
 * Login / Signup layout: brand on the left, form on the right (stacks on narrow viewports).
 */
export function AuthPageShell({ children }: Props) {
  return (
    <div className="auth-page">
      <AuthGymBackdrop />
      <div className="auth-page-layout">
        <div className="auth-page-brand">
          <p className="auth-page-tagline">
            <AuthBrandTyping />
          </p>
          <p className="auth-page-brand-text">MY-G-YM</p>
        </div>
        <div className="auth-page-form-wrap">{children}</div>
      </div>
    </div>
  )
}
