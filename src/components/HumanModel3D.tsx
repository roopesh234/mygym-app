/**
 * MY-G-YM — R3F mannequin: capsule/rounded parts, Orbit, Drei environment rig.
 * Maps touch to `MuscleKey`; pairs with `muscleData` on the gym page.
 */
import { Canvas } from '@react-three/fiber'
import {
  Capsule,
  ContactShadows,
  OrbitControls,
  RoundedBox,
} from '@react-three/drei'
import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { AnatomyDreiRig } from './AnatomyDreiRig'
import type { MuscleKey } from '../data/types'

type Gender = 'male' | 'female'

interface PartDef {
  muscle: MuscleKey
  pos: [number, number, number]
  size: [number, number, number]
}

const MUSCLE_BASE = '#b84a4a'
const MUSCLE_SHADOW = '#7a3030'
const SELECT_CYAN = '#22d3ee'

const MALE_PARTS: PartDef[] = [
  { muscle: 'chest', pos: [0, 1.28, 0.11], size: [0.5, 0.2, 0.13] },
  { muscle: 'abs', pos: [-0.1, 1.12, 0.1], size: [0.18, 0.1, 0.1] },
  { muscle: 'abs', pos: [0.1, 1.12, 0.1], size: [0.18, 0.1, 0.1] },
  { muscle: 'abs', pos: [-0.1, 0.97, 0.1], size: [0.18, 0.1, 0.1] },
  { muscle: 'abs', pos: [0.1, 0.97, 0.1], size: [0.18, 0.1, 0.1] },
  { muscle: 'obliques', pos: [-0.16, 1.05, 0.07], size: [0.11, 0.21, 0.09] },
  { muscle: 'obliques', pos: [0.16, 1.05, 0.07], size: [0.11, 0.21, 0.09] },
  { muscle: 'shoulders', pos: [-0.31, 1.36, 0.03], size: [0.15, 0.13, 0.15] },
  { muscle: 'shoulders', pos: [0.31, 1.36, 0.03], size: [0.15, 0.13, 0.15] },
  { muscle: 'biceps', pos: [-0.37, 1.12, 0.09], size: [0.11, 0.23, 0.11] },
  { muscle: 'biceps', pos: [0.37, 1.12, 0.09], size: [0.11, 0.23, 0.11] },
  { muscle: 'triceps', pos: [-0.37, 1.1, -0.07], size: [0.11, 0.21, 0.11] },
  { muscle: 'triceps', pos: [0.37, 1.1, -0.07], size: [0.11, 0.21, 0.11] },
  { muscle: 'forearms', pos: [-0.39, 0.81, 0.04], size: [0.09, 0.22, 0.09] },
  { muscle: 'forearms', pos: [0.39, 0.81, 0.04], size: [0.09, 0.22, 0.09] },
  { muscle: 'traps', pos: [0, 1.46, -0.04], size: [0.34, 0.1, 0.13] },
  { muscle: 'rearDelts', pos: [-0.29, 1.36, -0.1], size: [0.13, 0.11, 0.11] },
  { muscle: 'rearDelts', pos: [0.29, 1.36, -0.1], size: [0.13, 0.11, 0.11] },
  { muscle: 'lats', pos: [-0.21, 1.18, -0.11], size: [0.15, 0.3, 0.11] },
  { muscle: 'lats', pos: [0.21, 1.18, -0.11], size: [0.15, 0.3, 0.11] },
  { muscle: 'lowerBack', pos: [0, 1.02, -0.12], size: [0.32, 0.15, 0.1] },
  { muscle: 'glutes', pos: [0, 0.86, -0.13], size: [0.44, 0.15, 0.15] },
  { muscle: 'quads', pos: [-0.2, 0.68, 0.1], size: [0.1, 0.2, 0.11] },
  { muscle: 'quads', pos: [-0.08, 0.68, 0.1], size: [0.1, 0.2, 0.11] },
  { muscle: 'quads', pos: [-0.2, 0.45, 0.09], size: [0.1, 0.2, 0.12] },
  { muscle: 'quads', pos: [-0.08, 0.45, 0.09], size: [0.1, 0.2, 0.12] },
  { muscle: 'quads', pos: [0.08, 0.68, 0.1], size: [0.1, 0.2, 0.11] },
  { muscle: 'quads', pos: [0.2, 0.68, 0.1], size: [0.1, 0.2, 0.11] },
  { muscle: 'quads', pos: [0.08, 0.45, 0.09], size: [0.1, 0.2, 0.12] },
  { muscle: 'quads', pos: [0.2, 0.45, 0.09], size: [0.1, 0.2, 0.12] },
  { muscle: 'hamstrings', pos: [-0.1, 0.62, -0.1], size: [0.12, 0.2, 0.1] },
  { muscle: 'hamstrings', pos: [-0.1, 0.4, -0.09], size: [0.12, 0.2, 0.1] },
  { muscle: 'hamstrings', pos: [0.1, 0.62, -0.1], size: [0.12, 0.2, 0.1] },
  { muscle: 'hamstrings', pos: [0.1, 0.4, -0.09], size: [0.12, 0.2, 0.1] },
  { muscle: 'calves', pos: [-0.1, 0.28, 0.02], size: [0.1, 0.15, 0.1] },
  { muscle: 'calves', pos: [-0.1, 0.1, 0.02], size: [0.1, 0.15, 0.1] },
  { muscle: 'calves', pos: [0.1, 0.28, 0.02], size: [0.1, 0.15, 0.1] },
  { muscle: 'calves', pos: [0.1, 0.1, 0.02], size: [0.1, 0.15, 0.1] },
]

const FEMALE_PARTS: PartDef[] = MALE_PARTS.map((p) => {
  const s = p.size.slice() as [number, number, number]
  const pos = p.pos.slice() as [number, number, number]
  if (p.muscle === 'glutes' || p.muscle === 'quads') {
    s[0] *= 1.1
    s[2] *= 1.06
    pos[0] *= 1.02
  }
  if (p.muscle === 'chest') {
    s[0] *= 0.92
    s[1] *= 0.95
  }
  if (p.muscle === 'shoulders') {
    s[0] *= 0.9
  }
  if (p.muscle === 'abs' || p.muscle === 'obliques') {
    s[0] *= 0.88
  }
  return { muscle: p.muscle, pos, size: s }
})

function partsFor(gender: Gender): PartDef[] {
  return gender === 'female' ? FEMALE_PARTS : MALE_PARTS
}

const CAPSULE_MUSCLE = new Set<MuscleKey>([
  'biceps',
  'triceps',
  'forearms',
  'quads',
  'hamstrings',
  'calves',
  'obliques',
])

function capsuleFromBox(
  sx: number,
  sy: number,
  sz: number
): { r: number; h: number } | null {
  const r = Math.min(sx, sz) * 0.5 * 0.92
  const h = Math.max(0.02, sy - 2 * r)
  if (h < 0.015 || r < 0.02) return null
  return { r, h }
}

function MuscleMesh({
  part,
  selected,
  gender,
  hovered,
  onHover,
  onSelect,
}: {
  part: PartDef
  selected: MuscleKey | null
  gender: Gender
  hovered: MuscleKey | null
  onHover: (k: MuscleKey | null) => void
  onSelect: (k: MuscleKey) => void
}) {
  const { muscle, pos, size } = part
  const isSel = selected === muscle
  const isHov = hovered === muscle
  const rough = 0.55
  const metal = 0.05

  const [sx, sy, sz] = useMemo(() => {
    let base = size
    if (gender === 'female' && (muscle === 'glutes' || muscle === 'quads')) {
      base = [size[0] * 1.04, size[1], size[2] * 1.02] as [number, number, number]
    }
    if (isHov || isSel) {
      return [base[0] * 1.04, base[1] * 1.03, base[2] * 1.04]
    }
    return base
  }, [gender, isHov, isSel, muscle, size])

  const matColor = useMemo(() => {
    if (isSel) return new THREE.Color(SELECT_CYAN)
    if (isHov) return new THREE.Color(MUSCLE_BASE).lerp(new THREE.Color('#fff'), 0.12)
    return new THREE.Color(MUSCLE_BASE)
  }, [isHov, isSel])

  const cap = useMemo(() => {
    if (!CAPSULE_MUSCLE.has(muscle)) return null
    return capsuleFromBox(sx, sy, sz)
  }, [muscle, sx, sy, sz])

  const onPick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    onSelect(muscle)
  }
  const onOver = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    onHover(muscle)
    document.body.style.cursor = 'pointer'
  }
  const onOut = () => {
    onHover(null)
    document.body.style.cursor = 'auto'
  }

  const matProps = {
    color: matColor,
    emissive: isSel ? new THREE.Color(SELECT_CYAN) : new THREE.Color(MUSCLE_SHADOW),
    emissiveIntensity: isSel ? 0.55 : isHov ? 0.12 : 0.06,
    metalness: metal,
    roughness: rough,
  } as const

  return (
    <group position={pos}>
      {cap ? (
        <Capsule
          args={[cap.r, cap.h, 4, 10, 1]}
          onClick={onPick}
          onPointerOver={onOver}
          onPointerOut={onOut}
        >
          <meshStandardMaterial {...matProps} />
        </Capsule>
      ) : (
        <RoundedBox
          args={[sx, sy, sz]}
          radius={0.03}
          smoothness={3}
          onClick={onPick}
          onPointerOver={onOver}
          onPointerOut={onOut}
        >
          <meshStandardMaterial {...matProps} />
        </RoundedBox>
      )}
    </group>
  )
}

function Mannequin({
  gender,
  selected,
  onSelect,
  hovered,
  onHover,
}: {
  gender: Gender
  selected: MuscleKey | null
  onSelect: (k: MuscleKey) => void
  hovered: MuscleKey | null
  onHover: (k: MuscleKey | null) => void
}) {
  const parts = useMemo(() => partsFor(gender), [gender])
  const gScale: [number, number, number] =
    gender === 'female' ? [0.94, 0.99, 1.05] : [1, 1, 1]

  return (
    <group position={[0, -0.15, 0]} scale={gScale}>
      <mesh position={[0, 1.58, 0]}>
        <sphereGeometry args={[0.11, 32, 32]} />
        <meshStandardMaterial color="#3a3545" roughness={0.65} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.12, 20]} />
        <meshStandardMaterial color="#3a3545" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.13, 0.1, 0.14, 12]} />
        <meshStandardMaterial color="#1c1a22" roughness={0.75} />
      </mesh>
      {parts.map((p, i) => (
        <MuscleMesh
          key={`${p.muscle}-${i}`}
          part={p}
          selected={selected}
          gender={gender}
          hovered={hovered}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

export function HumanModel3D({
  gender,
  selectedMuscle,
  onSelectMuscle,
}: {
  gender: Gender
  selectedMuscle: MuscleKey | null
  onSelectMuscle: (k: MuscleKey | null) => void
}) {
  const [hovered, setHovered] = useState<MuscleKey | null>(null)

  return (
    <div className="canvas-wrap">
      <Canvas
        camera={{ position: [0, 0.85, 2.5], fov: 40 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => onSelectMuscle(null)}
      >
        <color attach="background" args={['#12121a']} />
        <AnatomyDreiRig gridY={-0.18} />
        <ambientLight intensity={0.25} />
        <hemisphereLight args={['#5a4a5a', '#1a1a1e', 0.5]} />
        <directionalLight
          position={[2.2, 4, 1.6]}
          intensity={1.05}
          color="#fff5f0"
        />
        <directionalLight position={[-1.5, 2, -1.8]} intensity={0.26} color="#8ab4ff" />
        <pointLight position={[0, 2, 1.2]} intensity={0.18} color="#ffeedd" />
        <Mannequin
          gender={gender}
          selected={selectedMuscle}
          onSelect={onSelectMuscle}
          hovered={hovered}
          onHover={setHovered}
        />
        <ContactShadows
          position={[0, -0.16, 0]}
          opacity={0.55}
          scale={12}
          blur={2.2}
        />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={1.3}
          maxDistance={4.2}
          minPolarAngle={0.12}
          maxPolarAngle={Math.PI / 2 + 0.15}
          target={[0, 0.75, 0]}
        />
      </Canvas>
      <p className="canvas-hint">
        Drag 360° · scroll zoom · click muscle · use view cube (corner) to jump faces
      </p>
    </div>
  )
}
