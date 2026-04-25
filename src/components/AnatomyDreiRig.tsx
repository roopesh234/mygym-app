/**
 * MY-G-YM — 3D gym extras: Environment, GizmoViewcube, Grid (drei).
 */
import { Suspense } from 'react'
import { Environment, GizmoHelper, GizmoViewcube, Grid } from '@react-three/drei'
import { DoubleSide } from 'three'

export function AnatomyDreiRig({ gridY = -0.2 }: { gridY?: number }) {
  return (
    <>
      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.42} background={false} />
      </Suspense>
      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewcube
          color="#2a2a38"
          textColor="#94a3b8"
          opacity={0.9}
        />
      </GizmoHelper>
      <Grid
        position={[0, gridY, 0]}
        args={[20, 20]}
        cellSize={0.55}
        cellThickness={0.4}
        cellColor="#1c1c28"
        sectionSize={3.3}
        sectionThickness={0.7}
        sectionColor="#2e2e3a"
        fadeDistance={20}
        fadeStrength={0.9}
        infiniteGrid
        side={DoubleSide}
      />
    </>
  )
}
