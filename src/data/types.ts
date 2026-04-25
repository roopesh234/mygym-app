/**
 * MY-G-YM — shared TypeScript: muscles, exercises, cardio, tips.
 */
export type MuscleKey =
  | 'shoulders'
  | 'chest'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'hamstrings'
  | 'calves'
  | 'traps'
  | 'lats'
  | 'lowerBack'
  | 'rearDelts'
  | 'glutes'

export type LegendView = 'front' | 'back' | 'both'

export interface Exercise {
  name: string
  sets: string
  tip: string
}

export interface MuscleInfo {
  name: string
  icon: string
  color: string
  gymFocus: string
  maleNote: string
  femaleNote: string
  exercises: Exercise[]
}

export type Intensity = 'beginner' | 'intermediate' | 'advanced'

export type CardioId = 'running' | 'cycling' | 'hiit' | 'swimming' | 'jumprope' | 'rowing'

export interface CardioDay {
  day: string
  name: string
  detail: string
  dur: string
  cal: string
}

export interface CardioType {
  name: string
  icon: string
  burn: string
  plans: Record<Intensity, CardioDay[]>
}

export interface FitnessTip {
  icon: string
  title: string
  body: string
}
