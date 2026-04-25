/**
 * MY-G-YM — shell: nav, [Motion] page transition + scroll, outlet, footer.
 * @see https://motion.dev/
 */
import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useAuth } from '../hooks/useAuth'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  'nav-link' + (isActive ? ' nav-link-active' : '')

export function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const ease = [0.33, 1, 0.68, 1] as const
  const duration = reduceMotion === true ? 0.01 : 0.24
  const withMotion = reduceMotion !== true

  // Smooth (or instant) scroll to top when the route changes — pairs with page enter animation.
  useEffect(() => {
    const useInstant = reduceMotion === true
    try {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: useInstant ? 'auto' : 'smooth',
      })
    } catch {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, reduceMotion])

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <NavLink to="/" className="nav-brand mygym-brand">
          MY-G-YM
        </NavLink>
        <div className="nav-links">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/calculator" className={linkClass}>
            BMI
          </NavLink>
          <NavLink to="/weight" className={linkClass}>
            Weight
          </NavLink>
          <NavLink to="/gym" className={linkClass}>
            3D Gym
          </NavLink>
          <NavLink to="/cardio" className={linkClass}>
            Cardio
          </NavLink>
          <NavLink to="/nutrition" className={linkClass}>
            Intake
          </NavLink>
        </div>
        <div className="auth-nav">
          <span className="auth-nav-user">{user?.username ?? user?.email}</span>
          <button type="button" className="auth-nav-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </nav>
      <main className="main-outlet main-outlet--motion">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={location.pathname}
            className="page-transition"
            initial={
              withMotion
                ? { opacity: 0, y: 10 }
                : { opacity: 0 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              withMotion
                ? { opacity: 0, y: -6 }
                : { opacity: 0 }
            }
            transition={{ type: 'tween', ease, duration }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="app-footer">
        <div className="footer-brand">Roopesh S</div>
        <div className="footer-role">Full-Stack Software Engineer</div>
        <div className="footer-links">
          <a
            href="https://github.com/roopesh234"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <svg className="footer-icon" viewBox="0 0 24 24" aria-hidden>
              <path
                fill="currentColor"
                d="M12 .297C5.373.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.744.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.52 11.52 0 013.003-.404 11.52 11.52 0 013.003.404c2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297 24 5.67 18.627.297 12 .297z"
              />
            </svg>
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/roopesh234/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <svg className="footer-icon" viewBox="0 0 24 24" aria-hidden>
              <path
                fill="currentColor"
                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
              />
            </svg>
            LinkedIn
          </a>
          <a href="mailto:sroopesh242@gmail.com" className="footer-link">
            <svg className="footer-icon" viewBox="0 0 24 24" aria-hidden>
              <path
                fill="currentColor"
                d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"
              />
            </svg>
            Email
          </a>
        </div>
        <p className="footer-copy">
          © {new Date().getFullYear()} Roopesh S · MY-G-YM
        </p>
      </footer>
    </div>
  )
}
