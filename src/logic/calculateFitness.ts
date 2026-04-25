/**
 * MY-G-YM — fitness math: BMI, BMR, TDEE, target-date projection.
 */
import type { FitnessTip } from '../data/types'

export interface CalculatorInput {
  gender: 'male' | 'female'
  age: number
  weight: number
  height: number
  calories: number
  activity: number
  targetWeight: number
  months: number
}

export interface CalculatorResult {
  bmi: number
  bmiCategory: string
  bmiColor: string
  bmiEmoji: string
  needlePct: number
  tdee: number
  diff: number
  diffLabel: string
  kgPerMonth: number
  monthlyWeights: { month: number; weight: number; progress: number }[]
  tips: FitnessTip[]
}

export function calculateFitness(input: CalculatorInput): CalculatorResult {
  const {
    gender,
    age,
    weight,
    height,
    calories,
    activity,
    targetWeight,
    months,
  } = input

  const bmi = weight / (height / 100) ** 2

  let bmiCategory: string
  let bmiColor: string
  let bmiEmoji: string
  if (bmi < 18.5) {
    bmiCategory = 'Underweight'
    bmiColor = 'var(--blue)'
    bmiEmoji = '🫁'
  } else if (bmi < 25) {
    bmiCategory = 'Normal Weight 🎉'
    bmiColor = 'var(--neon)'
    bmiEmoji = '✅'
  } else if (bmi < 30) {
    bmiCategory = 'Overweight'
    bmiColor = 'var(--warn)'
    bmiEmoji = '⚠️'
  } else {
    bmiCategory = 'Obese'
    bmiColor = 'var(--danger)'
    bmiEmoji = '🚨'
  }

  const needlePct = Math.min(Math.max(((bmi - 10) / 30) * 100, 2), 98)

  const bmr =
    gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161
  const tdee = Math.round(bmr * activity)
  const diff = calories - tdee

  let diffLabel: string
  if (diff < 0) diffLabel = 'Calorie Deficit 🔽'
  else if (diff === 0) diffLabel = 'Maintenance 🟰'
  else diffLabel = 'Calorie Surplus 🔼'

  const kgPerMonth = (diff / 7700) * 30

  const weightDiff = targetWeight - weight
  const monthlyWeights: { month: number; weight: number; progress: number }[] =
    []
  for (let m = 1; m <= months; m++) {
    const projected = weight + (weightDiff / months) * m
    const progress =
      weightDiff === 0 ? 0 : Math.abs((projected - weight) / weightDiff) * 100
    monthlyWeights.push({ month: m, weight: projected, progress })
  }

  const tips = buildTips(bmi, diff, age)

  return {
    bmi,
    bmiCategory,
    bmiColor,
    bmiEmoji,
    needlePct,
    tdee,
    diff,
    diffLabel,
    kgPerMonth,
    monthlyWeights,
    tips,
  }
}

function buildTips(bmi: number, calDiff: number, age: number): FitnessTip[] {
  const tips: FitnessTip[] = []
  if (bmi < 18.5) {
    tips.push({
      icon: '🥩',
      title: 'Increase Protein',
      body: 'Aim for 1.6–2.2g protein per kg of body weight to build lean mass safely.',
    })
    tips.push({
      icon: '🍚',
      title: 'Calorie Dense Foods',
      body: 'Add healthy fats (nuts, avocado, olive oil) and complex carbs to increase your intake.',
    })
  } else if (bmi >= 25) {
    tips.push({
      icon: '🥗',
      title: 'Calorie Deficit',
      body: 'A 500 kcal daily deficit leads to ~0.5kg/week loss. Sustainable and healthy!',
    })
    tips.push({
      icon: '🏃',
      title: 'Cardio + Strength',
      body: 'Combine HIIT 3×/week with resistance training to preserve muscle while losing fat.',
    })
  } else {
    tips.push({
      icon: '✅',
      title: 'Maintain Balance',
      body: "You're in a healthy BMI range! Focus on body composition and functional fitness.",
    })
    tips.push({
      icon: '🏋️',
      title: 'Build Muscle',
      body: 'Progressive overload resistance training will improve body composition even at healthy weight.',
    })
  }
  if (calDiff < -700) {
    tips.push({
      icon: '⚠️',
      title: 'Deficit Too High',
      body: 'Extreme deficits cause muscle loss. Keep deficit under 500–700 kcal/day for best results.',
    })
  }
  if (age > 40) {
    tips.push({
      icon: '💊',
      title: 'Micronutrients Matter',
      body: 'Focus on Vitamin D, Calcium, Magnesium & Omega-3 for metabolism and bone health after 40.',
    })
  }
  tips.push({
    icon: '💧',
    title: 'Hydration',
    body: 'Drink 35–45ml water per kg bodyweight daily. Dehydration kills performance and metabolism.',
  })
  tips.push({
    icon: '😴',
    title: 'Sleep is King',
    body: '7–9 hours of quality sleep regulates cortisol and hunger hormones ghrelin/leptin.',
  })
  tips.push({
    icon: '📈',
    title: 'Track Consistently',
    body: 'Log food for at least 3 weeks. Awareness alone reduces intake by 10–15% on average.',
  })
  return tips.slice(0, 6)
}
