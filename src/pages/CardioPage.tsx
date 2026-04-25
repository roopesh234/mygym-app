/**
 * MY-G-YM — cardio type + intensity; shows weekly plan from `cardioData`.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buildCardioPrompt } from '../ai/prompts'
import { AiPanel } from '../components/AiPanel'
import { useFitness } from '../hooks/useFitness'
import { CARDIO_DATA, CARDIO_IDS } from '../data/cardioData'
import type { CardioId, Intensity } from '../data/types'

export function CardioPage() {
  const { profile } = useFitness()
  const [type, setType] = useState<CardioId>('running')
  const [level, setLevel] = useState<Intensity>('beginner')
  const data = CARDIO_DATA[type]
  const days = data.plans[level]

  return (
    <div className="page container-narrow">
      <div className="section-head">
        <span className="icon">🏃</span>
        <h2>Cardio programs</h2>
        <div className="line" />
      </div>
      {profile ? (
        <p className="bmi-hint-ok" role="status">
          Plan will use your saved BMI and TDEE from the calculator (last updated{' '}
          {new Date(profile.updatedAt).toLocaleString()}).
        </p>
      ) : (
        <p className="bmi-hint-miss" role="status">
          <Link to="/calculator">Run the BMI calculator</Link> first for plans that
          use your real metrics.
        </p>
      )}
      <div className="cardio-types-grid">
        {CARDIO_IDS.map((id) => {
          const c = CARDIO_DATA[id]
          return (
            <button
              key={id}
              type="button"
              className={
                'ct-card' + (type === id ? ' ct-active' : '')
              }
              onClick={() => setType(id)}
            >
              <div className="ct-icon">{c.icon}</div>
              <div className="ct-name">{c.name}</div>
              <div className="ct-burn">{c.burn}</div>
            </button>
          )
        })}
      </div>
      <div className="cardio-plan-box">
        <div className="cp-header">
          <span className="cp-icon">{data.icon}</span>
          <div>
            <div className="cp-title">{data.name} plan</div>
            <div className="cp-sub">7-day schedule · {data.burn}</div>
          </div>
        </div>
        <div className="cp-intensity-row">
          {(['beginner', 'intermediate', 'advanced'] as const).map((l) => (
            <button
              key={l}
              type="button"
              className={'cp-btn' + (level === l ? ' cp-active' : '')}
              onClick={() => setLevel(l)}
            >
              {l === 'beginner' && '🟢 '}
              {l === 'intermediate' && '🟡 '}
              {l === 'advanced' && '🔴 '}
              {l}
            </button>
          ))}
        </div>
        <div className="cp-week">
          {days.map((d) => (
            <div key={d.day + d.name} className="cp-day">
              <div className="cp-day-badge">{d.day}</div>
              <div>
                <div className="cp-day-name">{d.name}</div>
                <div className="cp-day-detail">{d.detail}</div>
              </div>
              <div className="cp-day-stats">
                <div>
                  <div className="cp-day-stat-val">{d.dur}</div>
                  <div className="cp-day-stat-lbl">Duration</div>
                </div>
                <div>
                  <div className="cp-day-stat-val cp-cal">{d.cal}</div>
                  <div className="cp-day-stat-lbl">kcal</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <AiPanel
          key={type + level}
          className="ai-cardio-panel"
          title="AI: personalize this week"
          buttonLabel="Get AI plan for this program"
          build={() => buildCardioPrompt(profile, type, level)}
        />
      </div>
    </div>
  )
}
