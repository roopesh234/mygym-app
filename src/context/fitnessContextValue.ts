/**
 * MY-G-YM — React context value for saved calculator / BMI profile.
 */
import { createContext } from 'react'
import type { FitnessProfile } from './fitnessTypes'

export type FitnessContextValue = {
  profile: FitnessProfile | null
  setProfile: (p: FitnessProfile) => void
  clearProfile: () => void
}

export const FitnessContext = createContext<FitnessContextValue | null>(null)
