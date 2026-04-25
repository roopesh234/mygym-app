/**
 * MY-G-YM — read/write calculator profile from `FitnessProvider`.
 */
import { useContext } from 'react'
import { FitnessContext } from '../context/fitnessContextValue'

export function useFitness() {
  const v = useContext(FitnessContext)
  if (!v) throw new Error('useFitness must be used under FitnessProvider')
  return v
}
