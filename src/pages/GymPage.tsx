/**
 * MY-G-YM — 3D muscle map + side panel (quick pick + workouts).
 */
import { useState } from 'react'
import { buildGymMusclePrompt } from '../ai/prompts'
import { AiPanel } from '../components/AiPanel'
import { useFitness } from '../hooks/useFitness'
import { HumanModel3D } from '../components/HumanModel3D'
import { MUSCLE_DATA, MUSCLE_LEGEND } from '../data/muscleData'
import type { MuscleKey } from '../data/types'

export function GymPage() {
  const { profile } = useFitness()
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [selected, setSelected] = useState<MuscleKey | null>(null)
  const info = selected ? MUSCLE_DATA[selected] : null
  const note = info
    ? gender === 'female'
      ? info.femaleNote
      : info.maleNote
    : ''

  return (
    <div className="page gym-page">
      <div className="section-head">
        <span className="icon">🧬</span>
        <h2>3D muscle map</h2>
        <div className="line" />
      </div>
      <p className="gym-lead">
        Spin the body 360°. Tap a muscle for cyan selection, gym focus, and your
        lift list.
      </p>
      <div className="gym-toolbar">
        <div className="body-toggle-group">
          <button
            type="button"
            className={'body-btn' + (gender === 'male' ? ' active-m' : '')}
            onClick={() => setGender('male')}
          >
            Male
          </button>
          <button
            type="button"
            className={'body-btn' + (gender === 'female' ? ' active-f' : '')}
            onClick={() => setGender('female')}
          >
            Female
          </button>
        </div>
        {selected && (
          <button type="button" className="link-btn" onClick={() => setSelected(null)}>
            Clear selection
          </button>
        )}
      </div>
      <div className="gym-layout">
        <div className="gym-canvas-side">
          <HumanModel3D
            gender={gender}
            selectedMuscle={selected}
            onSelectMuscle={setSelected}
          />
        </div>
        <div className="gym-side-panel">
          {profile && (
            <p className="bmi-hint-ok bmi-hint-tight" role="status">
              Lifting ideas can use your BMI and weight from the calculator
              (BMI {profile.bmi.toFixed(1)}).
            </p>
          )}
          <div className="legend-block">
            <h3>Quick select</h3>
            <div className="muscle-legend-grid">
              {MUSCLE_LEGEND.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={
                    'ml-item' + (selected === m.key ? ' ml-active' : '')
                  }
                  style={
                    selected === m.key
                      ? { borderColor: MUSCLE_DATA[m.key].color }
                      : undefined
                  }
                  onClick={() => setSelected(m.key)}
                >
                  <span
                    className="ml-dot"
                    style={{ background: MUSCLE_DATA[m.key].color }}
                  />
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          {!info && (
            <div className="muscle-default">
              <div className="muscle-default-icon">🧬</div>
              <p>
                <strong>Tap the 3D body</strong> or a label to load exercises
                for that muscle.
              </p>
            </div>
          )}
          {info && (
            <div className="muscle-workout">
              <div className="mw-header">
                <span className="mw-icon">{info.icon}</span>
                <div>
                  <h3 className="mw-name" style={{ color: info.color }}>
                    {info.name}
                  </h3>
                  <p className="mw-gym-focus">{info.gymFocus}</p>
                </div>
              </div>
              {note && (
                <p className="mw-gender-note">
                  {gender === 'female' ? '♀ ' : '♂ '}
                  {note}
                </p>
              )}
              <ul className="mw-exercises">
                {info.exercises.map((ex, i) => (
                  <li key={ex.name} className="mw-ex">
                    <span className="mw-num">{i + 1}</span>
                    <div>
                      <div className="mw-ex-name">{ex.name}</div>
                      <div className="mw-ex-tip">{ex.tip}</div>
                    </div>
                    <div className="mw-sets">{ex.sets}</div>
                  </li>
                ))}
              </ul>
              <AiPanel
                key={info.name}
                className="ai-gym-panel"
                title="AI: sets, reps, weight progression"
                build={() =>
                  buildGymMusclePrompt(
                    profile,
                    info,
                    info.exercises.map((e) => e.name)
                  )
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
