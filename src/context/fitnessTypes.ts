/**
 * MY-G-YM — persisted body metrics from the calculator (for AI + other features).
 */
export type FitnessProfile = {
  /** ISO date when the profile was last saved from the calculator */
  updatedAt: string
  gender: 'male' | 'female'
  age: number
  weight: number
  height: number
  calories: number
  activity: number
  targetWeight: number
  timelineMonths: number
  bmi: number
  bmiCategory: string
  tdee: number
  /** calories - tdee */
  caloricDelta: number
  /** estimated kg change per month from that delta */
  kgPerMonth: number
}

export const FITNESS_STORAGE_KEY = 'mygym-fitness-profile-v1'
