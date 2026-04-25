/**
 * MY-G-YM — system + user copy for OpenAI. Not medical advice.
 */
import type { FitnessProfile } from '../context/fitnessTypes'
import type { CardioId, CardioType, Intensity, MuscleInfo } from '../data/types'
import { CARDIO_DATA } from '../data/cardioData'

const DISCLAIMER =
  'You are a fitness education assistant for MY-G-YM, not a doctor. Give practical, non-prescriptive advice. ' +
  'State clearly that users should check with a healthcare professional for medical issues. ' +
  'Be concise, use bullet points and small sections. No markdown tables. Use plain text and simple line breaks.'

const profileBlock = (p: FitnessProfile | null) => {
  if (!p) {
    return 'User has not run the in-app calculator yet, so treat BMI/energy needs as unknown and give general, conservative guidance. Ask them to use the BMI page first for better personalization.'
  }
  return `Use this profile (saved from the app calculator for this user) as fact:
- BMI: ${p.bmi.toFixed(1)} (${p.bmiCategory})
- Age: ${p.age}, gender: ${p.gender}
- Weight ${p.weight} kg, height ${p.height} cm, target ${p.targetWeight} kg, timeline ${p.timelineMonths} month(s)
- Stated activity multiplier (Katch activity factor): ${p.activity}
- TDEE estimate: ${p.tdee} kcal/day, intake entered: ${p.calories} kcal/day, balance ≈ ${p.caloricDelta > 0 ? '+' : ''}${p.caloricDelta} kcal (rough trend ~${p.kgPerMonth >= 0 ? '+' : ''}${p.kgPerMonth.toFixed(2)} kg/mo if sustained).`
}

export function buildBmiAfterCalcPrompt(
  p: FitnessProfile
): { system: string; user: string } {
  return {
    system: `${DISCLAIMER} Tailor a short, motivating action plan: training frequency, food approach, and what to track. Total length under 350 words.`,
    user: `${profileBlock(p)}\n\nThe user just calculated their plan in MY-G-YM. Summarize 3–5 priorities for the next ${p.timelineMonths} month(s) toward their target weight, aligned with the calorie/activity numbers above.`,
  }
}

export function buildCardioPrompt(
  p: FitnessProfile | null,
  type: CardioId,
  level: Intensity
): { system: string; user: string } {
  const c: CardioType = CARDIO_DATA[type]
  const days = c.plans[level]
  const dayLines = days
    .map(
      (d) =>
        `  - ${d.day} ${d.name}: ${d.detail} — ${d.dur} — ${d.cal} (label kcal, approximate from app data)`
    )
    .join('\n')
  return {
    system: `${DISCLAIMER} Personalize the existing template below: suggest per-session RPE, optional tweaks to total weekly duration, and rough weekly calorie burn (ranges). If BMI unknown, use moderate conservative defaults. Under 400 words.`,
    user: `${profileBlock(p)}\n\nThe user is viewing: ${c.name} at "${level}" intensity. Template week:\n${dayLines}\n\nExplain how to progress week-to-week, rest days, and a rough weekly kcal burn band for someone matching this profile. Reference the schedule above, do not invent a totally different 7-day layout unless a small fix makes it safer for their metrics.`,
  }
}

export function buildGymMusclePrompt(
  p: FitnessProfile | null,
  info: MuscleInfo,
  exerciseNames: string[]
): { system: string; user: string } {
  return {
    system: `${DISCLAIMER} Give set/rep schemes, a simple progression (weight or reps over weeks), and safety cues. This is for educational programming only — not a diagnosis. Under 350 words.`,
    user: `${profileBlock(p)}\n\nFocus muscle group: ${info.name} (${info.gymFocus}). Exercises the app already lists: ${exerciseNames.join(', ')}.\n\nFor each listed exercise, suggest: target sets, rep range, rest seconds, a starting RPE, and a rule for small weekly load increases. Adjust expectations using BMI/body size only as soft guidance (e.g. joint stress if BMI is high) — we do not have barbell 1RM data.`,
  }
}

export function buildNutritionPrompt(
  p: FitnessProfile | null,
  planMonths: number,
  dietaryNote: string
): { system: string; user: string } {
  return {
    system: `${DISCLAIMER} Suggest a flexible meal pattern, rough calorie band vs TDEE, macro ranges, 2–3 example days, and weekly habits. If intake/TDEE unknown, use generic maintenance ranges by sex/height only as loose examples. No extreme deficits. Under 500 words. Use bullet lists, no fake precision.`,
    user: `${profileBlock(p)}\n\nThe user wants a food/nutrition direction for approximately ${planMonths} month(s). ` +
      (dietaryNote.trim()
        ? `Preferences or constraints they typed: ${dietaryNote.trim()}\n`
        : 'No special dietary notes were given.\n') +
      `Align suggestions with the TDEE/goal implied by the profile when present; otherwise use balanced maintenance examples.`,
  }
}
