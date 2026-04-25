/**
 * MY-G-YM — map calculator input + result into a persisted `FitnessProfile`.
 */
import type { FitnessProfile } from '../context/fitnessTypes'
import type { CalculatorInput, CalculatorResult } from '../logic/calculateFitness'

export function toFitnessProfile(
  input: CalculatorInput,
  result: CalculatorResult
): FitnessProfile {
  return {
    updatedAt: new Date().toISOString(),
    gender: input.gender,
    age: input.age,
    weight: input.weight,
    height: input.height,
    calories: input.calories,
    activity: input.activity,
    targetWeight: input.targetWeight,
    timelineMonths: input.months,
    bmi: result.bmi,
    bmiCategory: result.bmiCategory,
    tdee: result.tdee,
    caloricDelta: result.diff,
    kgPerMonth: result.kgPerMonth,
  }
}
