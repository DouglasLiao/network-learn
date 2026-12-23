"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, Object3D, type InstancedMesh } from "three"

import { HIDDEN_SCALE } from "@/constants/scene"
import { PALETTE } from "@/scenes/shared/palette"

import { BLOCKED } from "./layout"

const dummy = new Object3D()

/** Unwanted packets that hit the wall and are dropped. */
export default function BlockedTraffic({ still }: { still: boolean }) {
  const threatsRef = useRef<InstancedMesh>(null)

  useFrame(({ clock }) => {
    const threats = threatsRef.current
    if (!threats) return
    BLOCKED.lanes.forEach((z, i) => {
      const t = still ? 0.5 + i * 0.15 : (clock.elapsedTime * 0.35 + i * 0.37) % 1
      const appear = MathUtils.smoothstep(t, 0, 0.12)
      const dropped = MathUtils.smoothstep(t, 0.82, 1)
      dummy.position.set(MathUtils.lerp(BLOCKED.fromX, BLOCKED.wallX, Math.min(1, t / 0.8)), 0.6 + (i % 2) * 0.8, z)
      dummy.scale.setScalar(Math.max(HIDDEN_SCALE, BLOCKED.size * appear * (1 - dropped)))
      dummy.updateMatrix()
      threats.setMatrixAt(i, dummy.matrix)
    })
    threats.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={threatsRef} args={[undefined, undefined, BLOCKED.lanes.length]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={PALETTE.threat} />
    </instancedMesh>
  )
}
