/**
 * MY-G-YM — per-muscle copy: gym focus, gender notes, exercise rows.
 */
import type { LegendView, MuscleInfo, MuscleKey } from './types'

export const MUSCLE_DATA: Record<MuscleKey, MuscleInfo> = {
  shoulders: {
    name: 'Shoulders',
    icon: '🎯',
    color: '#ff8c00',
    gymFocus: 'All three delt heads: overhead press, laterals, face pulls, rear work.',
    maleNote:
      'Focus on overhead pressing strength and lateral raises for width.',
    femaleNote:
      'Prioritize lateral raises and face pulls for defined, sculpted shoulders without bulk.',
    exercises: [
      {
        name: 'Barbell Overhead Press',
        sets: '4×6-8',
        tip: 'Strict form, no leg drive, full lockout overhead',
      },
      {
        name: 'Dumbbell Lateral Raise',
        sets: '4×12-15',
        tip: 'Slight forward lean, control the descent, pinky high',
      },
      {
        name: 'Arnold Press',
        sets: '3×10-12',
        tip: 'Full rotation — hits all shoulder angles',
      },
      {
        name: 'Cable Face Pull',
        sets: '3×15-20',
        tip: 'External rotation at peak — protects shoulder health',
      },
      {
        name: 'Front Plate Raise',
        sets: '3×12',
        tip: 'Slow and controlled — front delt / front raise focus',
      },
    ],
  },
  chest: {
    name: 'Chest',
    icon: '💪',
    color: '#ff4d1c',
    gymFocus: 'Flat, incline & upper chest: bench, fly, push-up angles.',
    maleNote:
      'Flat, incline and decline work hits all three regions for full chest development.',
    femaleNote:
      'Chest training lifts and shapes — incline press and flyes are especially effective.',
    exercises: [
      {
        name: 'Barbell Bench Press',
        sets: '4×6-8',
        tip: 'Shoulder-width grip, full ROM, controlled negative',
      },
      {
        name: 'Incline Dumbbell Press',
        sets: '3×10-12',
        tip: '30–45° incline hits upper chest (incline press angle)',
      },
      {
        name: 'Cable Flyes',
        sets: '3×12-15',
        tip: 'Feel the deep pec stretch, squeeze at peak contraction',
      },
      {
        name: 'Decline Push-Ups',
        sets: '3×15-20',
        tip: 'Feet elevated emphasizes lower chest fibres',
      },
      {
        name: 'Pec Deck Machine',
        sets: '3×12',
        tip: 'Constant tension throughout — great finishing move',
      },
    ],
  },
  biceps: {
    name: 'Biceps',
    icon: '💪',
    color: '#ffcc00',
    gymFocus: 'Bicep peak & arm thickness: curls, incline, hammer, preacher.',
    maleNote:
      'Vary grip width and elbow position to hit both heads for peak and thickness.',
    femaleNote:
      'Higher rep ranges (12-15) with moderate weight build lean, defined arms.',
    exercises: [
      {
        name: 'Barbell Curl',
        sets: '4×8-10',
        tip: 'Full extension at bottom, peak squeeze at top, no swinging',
      },
      {
        name: 'Incline Dumbbell Curl',
        sets: '3×10-12',
        tip: 'Stretches the long head — best for building the bicep peak',
      },
      {
        name: 'Hammer Curl',
        sets: '3×12',
        tip: 'Neutral grip targets brachialis for overall arm thickness',
      },
      {
        name: 'Preacher Curl',
        sets: '3×10',
        tip: 'Eliminates cheating — true bicep isolation',
      },
      {
        name: 'Cable Concentration Curl',
        sets: '3×12-15',
        tip: 'Constant tension through full ROM',
      },
    ],
  },
  triceps: {
    name: 'Triceps',
    icon: '🔱',
    color: '#00f5a0',
    gymFocus: 'All three tricep heads: pressdowns, skull crushers, dip, overhead ext.',
    maleNote: 'Triceps make up 2/3 of upper arm — prioritise for arm size gains.',
    femaleNote:
      'Tricep work eliminates arm "jiggle" — overhead extensions are key for the long head.',
    exercises: [
      {
        name: 'Close-Grip Bench Press',
        sets: '4×8-10',
        tip: 'Hands shoulder-width, elbows tucked to sides',
      },
      {
        name: 'Skull Crushers (EZ Bar)',
        sets: '3×10-12',
        tip: 'Lower bar to forehead, full extension at top',
      },
      {
        name: 'Cable Pushdown',
        sets: '3×12-15',
        tip: 'Full lockout at bottom, elbows fixed at sides',
      },
      {
        name: 'Overhead Tricep Extension',
        sets: '3×12',
        tip: 'Fully stretches the long head — crucial for size',
      },
      {
        name: 'Dips',
        sets: '3×12-15',
        tip: 'Keep torso upright to maximise tricep activation',
      },
    ],
  },
  forearms: {
    name: 'Forearms',
    icon: '⚡',
    color: '#3d8bff',
    gymFocus: 'Forearm & grip: wrist curl, reverse curl, farmers carry, hangs.',
    maleNote: 'Thick forearms build grip strength for all compound lifts.',
    femaleNote:
      'Forearm work improves grip for pulling exercises and adds definition.',
    exercises: [
      {
        name: 'Barbell Wrist Curl',
        sets: '3×15-20',
        tip: 'Full ROM, forearms resting on bench',
      },
      {
        name: 'Reverse Wrist Curl',
        sets: '3×15',
        tip: 'Extensor focus — essential for balance and elbow health',
      },
      {
        name: 'Reverse Barbell Curl',
        sets: '3×12',
        tip: 'Overhand grip — excellent brachioradialis builder',
      },
      {
        name: "Farmer's Walk",
        sets: '3×30m',
        tip: 'Heavy weight, crush grip — real world strength',
      },
      {
        name: 'Dead Hang',
        sets: '3×30-60s',
        tip: 'Grip endurance and shoulder decompression',
      },
    ],
  },
  abs: {
    name: 'Abs',
    icon: '🎯',
    color: '#ff3366',
    gymFocus: 'Core & “six-pack”: crunches, leg raises, ab wheel, planks.',
    maleNote:
      'Abs are revealed by diet — train with resistance (cable crunches) for thickness.',
    femaleNote:
      'Core stability exercises like planks are as important as crunches for function.',
    exercises: [
      {
        name: 'Cable Crunch',
        sets: '4×15-20',
        tip: 'Round the spine — elbow to knee, do not pull with neck',
      },
      {
        name: 'Hanging Leg Raise',
        sets: '3×12-15',
        tip: 'Control the descent, no swinging, full hip flexion',
      },
      {
        name: 'Ab Wheel Rollout',
        sets: '3×8-12',
        tip: 'Brace the core hard, do not let lower back collapse',
      },
      {
        name: 'RKC Plank',
        sets: '3×30-45s',
        tip: 'Squeeze everything — maximises muscle activation',
      },
      {
        name: 'Dragon Flag',
        sets: '3×6-8',
        tip: 'Advanced full-core tension — progress slowly',
      },
    ],
  },
  obliques: {
    name: 'Obliques',
    icon: '🌀',
    color: '#f472b6',
    gymFocus: 'Side abs & rotation: cable chop, side plank, twists.',
    maleNote: 'Obliques create the V-taper and protect the spine under load.',
    femaleNote:
      'Strong obliques narrow the waist visually and improve posture.',
    exercises: [
      {
        name: 'Russian Twists',
        sets: '3×20',
        tip: 'Feet off floor for intensity, rotate fully each side',
      },
      {
        name: 'Side Plank',
        sets: '3×30-45s each',
        tip: 'Hip fully raised, body in straight line',
      },
      {
        name: 'Cable Woodchopper',
        sets: '3×12 each',
        tip: 'Rotate through full range, keep arms straight',
      },
      {
        name: 'Bicycle Crunch',
        sets: '3×20',
        tip: 'Slow tempo, full trunk rotation, opposite elbow to knee',
      },
      {
        name: 'Pallof Press',
        sets: '3×12 each',
        tip: 'Anti-rotation training — functional core stability',
      },
    ],
  },
  quads: {
    name: 'Quads',
    icon: '🦵',
    color: '#a855f7',
    gymFocus:
      'Front thigh: squats, leg press, split squat, leg extension, hack squat.',
    maleNote:
      'High-bar squats and leg press with low foot placement maximize quad growth.',
    femaleNote:
      'Bulgarian split squats and lunges build shapely quads and glutes simultaneously.',
    exercises: [
      {
        name: 'Back Squat (High Bar)',
        sets: '4×6-8',
        tip: 'Upright torso, high bar position emphasises quads',
      },
      {
        name: 'Leg Press',
        sets: '4×10-12',
        tip: 'Feet low and narrow on platform = more quad stimulus',
      },
      {
        name: 'Bulgarian Split Squat',
        sets: '3×10 each',
        tip: 'Most demanding unilateral quad movement',
      },
      {
        name: 'Leg Extension',
        sets: '3×12-15',
        tip: 'Terminal extension squeeze, slow 3s negative',
      },
      {
        name: 'Hack Squat',
        sets: '3×10-12',
        tip: 'Feet forward for outer quad sweep development',
      },
    ],
  },
  hamstrings: {
    name: 'Hamstrings',
    icon: '🦿',
    color: '#6366f1',
    gymFocus: 'Back of thigh: RDL, leg curl, Nordic, good morning — hip hinge + knee flexion.',
    maleNote: 'RDLs and leg curls balance the quads and protect the knee joint.',
    femaleNote:
      'Hamstring training rounds out the posterior chain and prevents injury.',
    exercises: [
      {
        name: 'Romanian Deadlift',
        sets: '4×8-10',
        tip: 'Hip hinge pattern, feel the stretch, neutral spine throughout',
      },
      {
        name: 'Lying Leg Curl',
        sets: '3×10-12',
        tip: 'Full ROM, pause at peak contraction, plantarflex foot',
      },
      {
        name: 'Nordic Hamstring Curl',
        sets: '3×6-8',
        tip: 'Eccentric king — most effective hamstring strengthener',
      },
      {
        name: 'Good Morning',
        sets: '3×10',
        tip: 'Moderate weight, hip hinge not squat pattern',
      },
      {
        name: 'Seated Leg Curl',
        sets: '3×12',
        tip: 'Changes knee angle — hits shorter head differently',
      },
    ],
  },
  calves: {
    name: 'Calves',
    icon: '🦶',
    color: '#06b6d4',
    gymFocus: 'Standing & seated calf raises, jumps — full stretch and pause.',
    maleNote:
      'Calves need high volume and full ROM — 2s up, 3s down, pause at stretch.',
    femaleNote:
      'Seated raises hit the lower calf; standing hits the “belly” with knees straight.',
    exercises: [
      {
        name: 'Standing Calf Raise',
        sets: '4×15-20',
        tip: 'Full ROM, 2s up, 3s down, pause and stretch at bottom',
      },
      {
        name: 'Seated Calf Raise',
        sets: '4×15-20',
        tip: 'Bent knee — more lower-calf / seated style load',
      },
      {
        name: 'Donkey Calf Raise',
        sets: '3×15',
        tip: 'Max stretch on the main calf; slow negatives',
      },
      {
        name: 'Single-Leg Calf Raise',
        sets: '3×15 each',
        tip: 'Fixes asymmetry, maximum overload per leg',
      },
      {
        name: 'Jump Rope',
        sets: '5×1 min',
        tip: 'Plyometric calf training — also great cardio',
      },
    ],
  },
  traps: {
    name: 'Traps',
    icon: '🏔️',
    color: '#10b981',
    gymFocus: 'Shrugs, face pulls, rows, carries — yoke, posture, scap control.',
    maleNote:
      'Heavy shrugs and power cleans build the upper trap "mountain" look.',
    femaleNote:
      'Focus on middle and lower trap work for improved posture and shoulder health.',
    exercises: [
      {
        name: 'Barbell Shrug',
        sets: '4×10-12',
        tip: "Straight up, don't roll shoulders — shorten the trap",
      },
      {
        name: 'Dumbbell Shrug',
        sets: '3×12-15',
        tip: 'Greater ROM than barbell for a deeper stretch',
      },
      {
        name: 'Cable Face Pull',
        sets: '3×15',
        tip: 'Middle and lower trap + rear delt combination',
      },
      {
        name: "Farmer's Walk",
        sets: '3×30m',
        tip: 'Loaded carry develops trap endurance under sustained tension',
      },
      {
        name: 'Power Clean',
        sets: '4×4-5',
        tip: 'Explosive trap recruitment from hip extension',
      },
    ],
  },
  lats: {
    name: 'Lats & Back',
    icon: '🦅',
    color: '#8b5cf6',
    gymFocus: 'Lats & mid-back: pull-up, pulldown, row, straight-arm pulldown.',
    maleNote:
      'Wide grip pull-ups and heavy rows build the V-taper and back thickness.',
    femaleNote:
      'Lat work creates a narrow-waist illusion and improves posture significantly.',
    exercises: [
      {
        name: 'Pull-Ups / Chin-Ups',
        sets: '4×6-10',
        tip: 'Dead hang start, full extension, chest to bar at top',
      },
      {
        name: 'Barbell Bent-Over Row',
        sets: '4×8-10',
        tip: 'Brace hard, row toward hips — not chest',
      },
      {
        name: 'Lat Pulldown',
        sets: '3×10-12',
        tip: 'Wide grip, pull to upper chest, retract scapula',
      },
      {
        name: 'Single-Arm Dumbbell Row',
        sets: '3×10-12 each',
        tip: 'Full ROM, let the shoulder blade move freely',
      },
      {
        name: 'Straight-Arm Pulldown',
        sets: '3×12-15',
        tip: 'Isolation — crush the lat contraction at bottom',
      },
    ],
  },
  lowerBack: {
    name: 'Lower Back',
    icon: '🔩',
    color: '#ef4444',
    gymFocus: 'Spinal erectors: deadlift, RDL, back extension, bird dog — stay neutral.',
    maleNote:
      'Deadlifts and hyperextensions are the foundation of lower back strength.',
    femaleNote:
      'Bird dogs and back extensions protect the spine during heavy compound lifts.',
    exercises: [
      {
        name: 'Conventional Deadlift',
        sets: '4×4-6',
        tip: 'King of posterior chain — neutral spine, lat engagement',
      },
      {
        name: 'Hyperextension',
        sets: '3×12-15',
        tip: 'Pause at top, do not hyperextend — squeeze glutes',
      },
      {
        name: 'Good Morning',
        sets: '3×10',
        tip: 'Light to moderate, perfect hip hinge pattern',
      },
      {
        name: 'Bird Dog',
        sets: '3×12 each',
        tip: 'Anti-rotation stability — do not let hips rotate',
      },
      {
        name: 'Superman Hold',
        sets: '3×30s',
        tip: 'Bodyweight extension endurance for spinal health',
      },
    ],
  },
  rearDelts: {
    name: 'Rear Delts',
    icon: '🎪',
    color: '#f97316',
    gymFocus: 'Rear shoulder: face pull, reverse fly, band pull-apart, rear row.',
    maleNote: 'Rear delts are chronically undertrained — face pulls every session.',
    femaleNote:
      'Rear delt work prevents the rounded-shoulder posture from desk work.',
    exercises: [
      {
        name: 'Cable Face Pull',
        sets: '4×15-20',
        tip: 'External rotation at peak — crucial for shoulder longevity',
      },
      {
        name: 'Reverse Pec Deck',
        sets: '3×12-15',
        tip: 'Control the weight, squeeze rear delts hard',
      },
      {
        name: 'Bent-Over Dumbbell Flye',
        sets: '3×12',
        tip: 'Torso parallel to floor, strict form, no momentum',
      },
      {
        name: 'Band Pull-Apart',
        sets: '3×20',
        tip: 'High reps for shoulder health and activation',
      },
      {
        name: 'Incline Rear Delt Row',
        sets: '3×12',
        tip: 'Elbow flared out = rear delt focus (not elbow back)',
      },
    ],
  },
  glutes: {
    name: 'Glutes',
    icon: '🏆',
    color: '#f59e0b',
    gymFocus: 'Hip thrust, RDL, squat, kickback, bridge — max, med, side abduction work.',
    maleNote:
      'Hip thrusts and deadlifts build powerful glutes for athletic performance.',
    femaleNote:
      'Glutes are the largest muscle group — hip thrusts and split squats are most effective.',
    exercises: [
      {
        name: 'Barbell Hip Thrust',
        sets: '4×10-12',
        tip: 'Full hip extension, squeeze hard at top for 1s',
      },
      {
        name: 'Romanian Deadlift',
        sets: '3×8-10',
        tip: 'Hip hinge with hip push-back for glute-ham tie-in',
      },
      {
        name: 'Bulgarian Split Squat',
        sets: '3×10 each',
        tip: 'Lean forward slightly to bias glutes over quads',
      },
      {
        name: 'Cable Kickback',
        sets: '3×15 each',
        tip: 'Isolated gluteus maximus contraction',
      },
      {
        name: 'Glute Bridge',
        sets: '3×15-20',
        tip: 'Master bodyweight before loading with barbell',
      },
    ],
  },
}

export const MUSCLE_LEGEND: { key: MuscleKey; label: string; view: LegendView }[] = [
  { key: 'shoulders', label: 'Shoulders', view: 'both' },
  { key: 'chest', label: 'Chest', view: 'front' },
  { key: 'biceps', label: 'Biceps', view: 'front' },
  { key: 'triceps', label: 'Triceps', view: 'back' },
  { key: 'forearms', label: 'Forearms', view: 'both' },
  { key: 'abs', label: 'Abs', view: 'front' },
  { key: 'obliques', label: 'Obliques', view: 'front' },
  { key: 'traps', label: 'Traps', view: 'back' },
  { key: 'lats', label: 'Lats/Back', view: 'back' },
  { key: 'lowerBack', label: 'Low Back', view: 'back' },
  { key: 'rearDelts', label: 'Rear Delt', view: 'back' },
  { key: 'quads', label: 'Quads', view: 'front' },
  { key: 'hamstrings', label: 'Hamstrings', view: 'back' },
  { key: 'glutes', label: 'Glutes', view: 'back' },
  { key: 'calves', label: 'Calves', view: 'both' },
]

export const ALL_MUSCLE_KEYS = Object.keys(MUSCLE_DATA) as MuscleKey[]

export function getMuscleInfo(id: MuscleKey | null): MuscleInfo | null {
  if (!id) return null
  return MUSCLE_DATA[id] ?? null
}
