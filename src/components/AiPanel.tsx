/**
 * MY-G-YM — “Get AI plan” with loading and error (uses POST /api/ai/suggest).
 */
import { useId, useState } from 'react'
import { fetchAiSuggest } from '../api/aiClient'

type BuildFn = () => { system: string; user: string }

export function AiPanel(props: {
  title: string
  buttonLabel?: string
  build: BuildFn
  className?: string
  /** When true, the button is disabled and a hint is shown. */
  disabled?: boolean
  disabledHint?: string
}) {
  const {
    title,
    buttonLabel = 'Get AI suggestions',
    build,
    className = '',
    disabled = false,
    disabledHint = 'This action is not available right now.',
  } = props
  const [text, setText] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const errId = useId()

  async function run() {
    if (disabled) return
    setErr(null)
    setLoading(true)
    try {
      const { system, user } = build()
      const out = await fetchAiSuggest({ system, user })
      setText(out)
    } catch (e) {
      setText(null)
      setErr(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`ai-panel card ${className}`.trim()}>
      <div className="ai-panel-head">
        <span className="ai-spark" aria-hidden>
          ✦
        </span>
        <h3 className="ai-panel-title">{title}</h3>
      </div>
      <p className="ai-panel-lead">
        OpenAI (via a local server) reads your app metrics to draft ideas — not medical advice.
      </p>
      <div className="ai-panel-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={run}
          disabled={loading || disabled}
          aria-describedby={err ? errId : undefined}
        >
          {loading ? '… contacting AI' : buttonLabel}
        </button>
      </div>
      {disabled && !text && <p className="ai-hint">{disabledHint}</p>}
      {err && (
        <p className="ai-error" id={errId} role="alert">
          {err}
        </p>
      )}
      {text && (
        <div className="ai-output" role="region" aria-label="AI response">
          <pre className="ai-prose">{text}</pre>
        </div>
      )}
    </div>
  )
}
