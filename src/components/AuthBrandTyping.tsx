import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/** Shown above MY-G-YM; re-types on every mount (each visit to login/signup). */
const TAGLINE =
  'Track workouts, body metrics, and nutrition in one place — your gym companion.'

const MS_PER_CHAR = 28

export function AuthBrandTyping() {
  const reduceMotion = useReducedMotion() === true
  const [text, setText] = useState(reduceMotion ? TAGLINE : '')
  const [showCaret, setShowCaret] = useState(!reduceMotion)

  useEffect(() => {
    if (reduceMotion) {
      setText(TAGLINE)
      setShowCaret(false)
      return
    }

    setText('')
    setShowCaret(true)
    let i = 0
    const id = setInterval(() => {
      i += 1
      setText(TAGLINE.slice(0, i))
      if (i >= TAGLINE.length) {
        clearInterval(id)
        setShowCaret(false)
      }
    }, MS_PER_CHAR)

    return () => clearInterval(id)
  }, [reduceMotion])

  return (
    <>
      <span aria-hidden className="auth-page-tagline-text">
        {text}
        {showCaret ? <span className="auth-page-tagline-caret" aria-hidden /> : null}
      </span>
      <span className="screen-reader-only">{TAGLINE}</span>
    </>
  )
}
