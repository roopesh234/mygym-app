/**
 * MY-G-YM — BMI, calories, and fitness projection form + results.
 */
import { useEffect, useMemo, useState } from 'react'
import { buildBmiAfterCalcPrompt } from '../ai/prompts'
import { AiPanel } from '../components/AiPanel'
import { useFitness } from '../hooks/useFitness'
import { toFitnessProfile } from '../lib/fitnessMappers'
import { calculateFitness } from '../logic/calculateFitness'
import type { CalculatorInput } from '../logic/calculateFitness'

export function CalculatorPage() {
  const { profile, setProfile } = useFitness()
  const [formHydrated, setFormHydrated] = useState(false)
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [age, setAge] = useState(25)
  const [weight, setWeight] = useState(70)
  const [height, setHeight] = useState(175)
  const [calories, setCalories] = useState(2000)
  const [activity, setActivity] = useState(1.55)
  const [targetWeight, setTargetWeight] = useState(65)
  const [months, setMonths] = useState(4)
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    if (formHydrated || !profile) {
      return
    }
    setGender(profile.gender)
    setAge(profile.age)
    setWeight(profile.weight)
    setHeight(profile.height)
    setCalories(profile.calories)
    setActivity(profile.activity)
    setTargetWeight(profile.targetWeight)
    setMonths(profile.timelineMonths)
    setShowResults(true)
    setFormHydrated(true)
  }, [profile, formHydrated])

  const calcInput: CalculatorInput = useMemo(
    () => ({
      gender,
      age,
      weight,
      height,
      calories,
      activity,
      targetWeight,
      months,
    }),
    [gender, age, weight, height, calories, activity, targetWeight, months]
  )

  const result = useMemo(() => {
    if (!showResults) return null
    return calculateFitness(calcInput)
  }, [showResults, calcInput])

  useEffect(() => {
    if (!result) return
    setProfile(toFitnessProfile(calcInput, result))
  }, [result, calcInput, setProfile])

  const pctAge = ((age - 10) / 70) * 100
  const pctMo = ((months - 1) / 11) * 100

  function runCalc() {
    if (!weight || !height || !age) {
      alert('Please fill in age, weight, and height.')
      return
    }
    setShowResults(true)
  }

  return (
    <div className="page container-narrow">
      <div className="section-head">
        <span className="icon">📊</span>
        <h2>Your Stats</h2>
        <div className="line" />
      </div>
      <div className="grid-2">
        <div className="card card-accent">
          <div className="card-title-row">
            <span>🏋️</span> Body metrics
          </div>
          <div className="field">
            <label>Gender</label>
            <div className="toggle-group">
              <input
                type="radio"
                name="g"
                id="g-m"
                checked={gender === 'male'}
                onChange={() => setGender('male')}
              />
              <label htmlFor="g-m">Male</label>
              <input
                type="radio"
                name="g"
                id="g-f"
                checked={gender === 'female'}
                onChange={() => setGender('female')}
              />
              <label htmlFor="g-f">Female</label>
            </div>
          </div>
          <div className="field">
            <label>Age</label>
            <div className="range-group">
              <input
                type="range"
                min={10}
                max={80}
                value={age}
                style={{ ['--pct' as string]: `${pctAge}%` }}
                onChange={(e) => setAge(+e.target.value)}
              />
              <span className="range-val">{age}</span>
            </div>
          </div>
          <div className="field">
            <label>Weight (kg)</label>
            <div className="input-wrap">
              <input
                type="number"
                value={weight}
                min={30}
                max={250}
                onChange={(e) => setWeight(+e.target.value)}
              />
              <span className="unit">kg</span>
            </div>
          </div>
          <div className="field">
            <label>Height (cm)</label>
            <div className="input-wrap">
              <input
                type="number"
                value={height}
                min={100}
                max={250}
                onChange={(e) => setHeight(+e.target.value)}
              />
              <span className="unit">cm</span>
            </div>
          </div>
        </div>
        <div className="card card-neon">
          <div className="card-title-row">
            <span>🎯</span> Goals &amp; calories
          </div>
          <div className="field">
            <label>Daily calories</label>
            <div className="input-wrap">
              <input
                type="number"
                value={calories}
                min={500}
                max={6000}
                onChange={(e) => setCalories(+e.target.value)}
              />
              <span className="unit">kcal</span>
            </div>
          </div>
          <div className="field">
            <label>Activity</label>
            <select
              value={activity}
              onChange={(e) => setActivity(+e.target.value)}
            >
              <option value={1.2}>Sedentary</option>
              <option value={1.375}>Light</option>
              <option value={1.55}>Moderate</option>
              <option value={1.725}>Active</option>
              <option value={1.9}>Very active</option>
            </select>
          </div>
          <div className="field">
            <label>Target weight (kg)</label>
            <div className="input-wrap">
              <input
                type="number"
                value={targetWeight}
                onChange={(e) => setTargetWeight(+e.target.value)}
              />
              <span className="unit">kg</span>
            </div>
          </div>
          <div className="field">
            <label>Timeline (months)</label>
            <div className="range-group">
              <input
                type="range"
                min={1}
                max={12}
                value={months}
                style={{ ['--pct' as string]: `${pctMo}%` }}
                onChange={(e) => setMonths(+e.target.value)}
              />
              <span className="range-val">{months} mo</span>
            </div>
          </div>
        </div>
      </div>
      <button type="button" className="btn" onClick={runCalc}>
        Calculate my plan
      </button>

      {result && (
        <div className="results-block">
          <div className="result-hero">
            <div className="result-hero-label">Body mass index</div>
            <div className="bmi-number" style={{ color: result.bmiColor as string }}>
              {result.bmi.toFixed(1)}
            </div>
            <div className="bmi-label" style={{ color: result.bmiColor as string }}>
              {result.bmiEmoji} {result.bmiCategory}
            </div>
            <div className="bmi-bar-wrap">
              <div className="bmi-bar-track" />
              <div
                className="bmi-needle"
                style={{ left: `${result.needlePct}%` }}
              />
            </div>
          </div>
          <div className="stat-grid">
            <div className="stat-box">
              <span>🔥</span>
              <div className="stat-val" style={{ color: 'var(--accent)' }}>
                {result.tdee}
              </div>
              <div className="stat-lbl">TDEE kcal/day</div>
            </div>
            <div className="stat-box">
              <span>🍽️</span>
              <div
                className="stat-val"
                style={{
                  color:
                    result.diff < 0
                      ? 'var(--neon)'
                      : result.diff > 0
                        ? 'var(--danger)'
                        : 'var(--accent2)',
                }}
              >
                {result.diff > 0 ? '+' : ''}
                {result.diff} kcal
              </div>
              <div className="stat-lbl">{result.diffLabel}</div>
            </div>
            <div className="stat-box">
              <span>⚖️</span>
              <div
                className="stat-val"
                style={{
                  color:
                    result.kgPerMonth < 0
                      ? 'var(--neon)'
                      : result.kgPerMonth > 0
                        ? 'var(--danger)'
                        : 'var(--accent2)',
                }}
              >
                {result.kgPerMonth >= 0 ? '+' : ''}
                {result.kgPerMonth.toFixed(2)} kg
              </div>
              <div className="stat-lbl">Est. change / month</div>
            </div>
          </div>
          <div className="progress-plan">
            <div className="plan-title">Month-by-month</div>
            {result.monthlyWeights.map((row) => (
              <div key={row.month} className="month-row">
                <span className="month-tag">M{row.month}</span>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${row.progress}%` }}
                  />
                </div>
                <span className="month-weight">{row.weight.toFixed(1)} kg</span>
              </div>
            ))}
          </div>
          <div className="tip-grid">
            {result.tips.map((t) => (
              <div key={t.title} className="tip-item">
                <span className="tip-icon">{t.icon}</span>
                <div>
                  <strong>{t.title}</strong>
                  <p className="tip-text">{t.body}</p>
                </div>
              </div>
            ))}
          </div>
          <AiPanel
            className="ai-panel-after-bmi"
            title="AI coach: your next steps"
            build={() => buildBmiAfterCalcPrompt(toFitnessProfile(calcInput, result))}
          />
        </div>
      )}
    </div>
  )
}
