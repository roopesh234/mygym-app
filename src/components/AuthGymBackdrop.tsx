/**
 * Full-screen auth background: floating gym emojis (Motion) + click bounce.
 * @see https://motion.dev/
 */
import { useCallback, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'

type Item = {
  emoji: string
  top: string
  left: string
  delay: number
  floatDur: number
  drift: number
  fontSize: number
}

const GYM_ITEMS: Item[] = [
  { emoji: '🏋️', top: '10%', left: '8%', delay: 0, floatDur: 5, drift: 12, fontSize: 2.1 },
  { emoji: '🥊', top: '14%', left: '82%', delay: 0.3, floatDur: 4.2, drift: 14, fontSize: 1.9 },
  { emoji: '💪', top: '38%', left: '6%', delay: 0.1, floatDur: 5.5, drift: 10, fontSize: 2.2 },
  { emoji: '🧘', top: '22%', left: '44%', delay: 0.6, floatDur: 6, drift: 8, fontSize: 1.8 },
  { emoji: '⚡', top: '58%', left: '88%', delay: 0.2, floatDur: 3.8, drift: 16, fontSize: 1.7 },
  { emoji: '🏃', top: '70%', left: '14%', delay: 0.4, floatDur: 4.8, drift: 11, fontSize: 1.9 },
  { emoji: '🥇', top: '78%', left: '50%', delay: 0.15, floatDur: 5.2, drift: 9, fontSize: 1.6 },
  { emoji: '🤸', top: '48%', left: '75%', delay: 0.5, floatDur: 4, drift: 13, fontSize: 1.5 },
  { emoji: '🔥', top: '6%', left: '52%', delay: 0.7, floatDur: 3.5, drift: 15, fontSize: 1.7 },
  { emoji: '👊', top: '60%', left: '38%', delay: 0.25, floatDur: 4.3, drift: 12, fontSize: 2 },
]

function FloatingEmoji({
  item,
  index,
  reduceMotion,
  bounceId,
}: {
  item: Item
  index: number
  reduceMotion: boolean
  bounceId: number
}) {
  if (reduceMotion) {
    return (
      <span
        className="auth-gym-emoji"
        style={{
          top: item.top,
          left: item.left,
          fontSize: `clamp(1.2rem, ${item.fontSize}rem, 2.5rem)`,
          opacity: 0.2,
        }}
        aria-hidden
      >
        {item.emoji}
      </span>
    )
  }

  return (
    <motion.div
      className="auth-gym-float"
      style={{
        top: item.top,
        left: item.left,
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: 0.28,
        y: [0, item.drift, 0],
        x: [0, item.drift * 0.4, 0, -item.drift * 0.35, 0],
        rotate: [0, 4, 0, -3, 0],
      }}
      transition={{
        opacity: { duration: 0.6, delay: item.delay },
        y: {
          duration: item.floatDur,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
          delay: item.delay,
        },
        x: {
          duration: item.floatDur * 1.2,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
          delay: item.delay * 0.5,
        },
        rotate: {
          duration: item.floatDur * 0.9,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
          delay: item.delay * 0.2,
        },
      }}
    >
      <motion.span
        key={`bounce-${index}-${bounceId}`}
        className="auth-gym-emoji"
        style={{
          fontSize: `clamp(1.2rem, ${item.fontSize}rem, 2.5rem)`,
          display: 'inline-block',
        }}
        initial={{ scale: 1, y: 0 }}
        animate={
          bounceId > 0
            ? { scale: [1, 1.26, 0.92, 1.08, 1], y: [0, -16, 5, -3, 0] }
            : { scale: 1, y: 0 }
        }
        transition={{
          type: 'spring',
          stiffness: 520,
          damping: 14,
          mass: 0.65,
        }}
        aria-hidden
      >
        {item.emoji}
      </motion.span>
    </motion.div>
  )
}

export function AuthGymBackdrop() {
  const [bounceId, setBounceId] = useState(0)
  const reduceMotion = useReducedMotion() === true

  const onBackdropDown = useCallback(
    (e: ReactPointerEvent) => {
      e.stopPropagation()
      if (reduceMotion) {
        return
      }
      setBounceId((n) => n + 1)
    },
    [reduceMotion]
  )

  return (
    <div
      className="auth-gym-backdrop"
      onPointerDown={onBackdropDown}
      role="presentation"
      tabIndex={-1}
    >
      <div className="auth-gym-backdrop__vignette" aria-hidden />
      {GYM_ITEMS.map((item, i) => (
        <FloatingEmoji
          key={`${item.emoji}-${i}`}
          item={item}
          index={i}
          reduceMotion={reduceMotion}
          bounceId={bounceId}
        />
      ))}
    </div>
  )
}
