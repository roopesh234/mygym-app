/**
 * MY-G-YM — Calorie & intake ideas with OpenAI, aligned to saved profile when present.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buildNutritionPrompt } from '../ai/prompts'
import { AiPanel } from '../components/AiPanel'
import { useFitness } from '../hooks/useFitness'

export function NutritionPage() {
  const { profile } = useFitness()
  const [planMonths, setPlanMonths] = useState(3)
  const [dietary, setDietary] = useState('')

  return (
    <div className="page container-narrow">
      <div className="section-head">
        <span className="icon">🥗</span>
        <h2>Calories &amp; intake (AI ideas)</h2>
        <div className="line" />
      </div>
      <p className="gym-lead">
        A flexible eating pattern to align with your goals. These ideas are for education, not
        a prescription; talk to a dietitian or doctor for medical nutrition therapy.
      </p>
      {profile ? (
        <p className="bmi-hint-ok" role="status">
          Using your saved metrics from the calculator: BMI {profile.bmi.toFixed(1)},{' '}
          TDEE ≈ {profile.tdee} kcal/day, intake {profile.calories} kcal/day. Updated{' '}
          {new Date(profile.updatedAt).toLocaleString()}.
        </p>
      ) : (
        <p className="bmi-hint-miss" role="status">
          <Link to="/calculator">Run the BMI calculator</Link> so the AI can match calories to
          your data; you can still generate a general plan below.
        </p>
      )}
      <div className="card card-accent nutrition-controls">
        <div className="field">
          <label>Plan length (months)</label>
          <div className="input-wrap">
            <input
              type="number"
              min={1}
              max={24}
              value={planMonths}
              onChange={(e) => setPlanMonths(Math.min(24, Math.max(1, +e.target.value)))}
            />
            <span className="unit">mo</span>
          </div>
        </div>
        <div className="field">
          <label>Preferences (optional)</label>
          <textarea
            className="nutrition-note"
            rows={3}
            value={dietary}
            onChange={(e) => setDietary(e.target.value)}
            placeholder="E.g. vegetarian, dairy-free, budget meals, more protein…"
            maxLength={2000}
          />
        </div>
      </div>
      <AiPanel
        key={planMonths + '\n' + dietary}
        title="AI food plan (big picture)"
        buttonLabel="Get AI food plan for this length"
        build={() => buildNutritionPrompt(profile, planMonths, dietary)}
      />
    </div>
  )
}
