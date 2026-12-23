"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, Object3D, type InstancedMesh } from "three"

import { BLOCKED, HIDDEN_SCALE } from "@/constants/scene"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const dummy = new Object3D()

/** Unwanted packets that hit the wall and are dropped. */
export default function BlockedTraffic({ from, to }: { from: Vec3, to: Vec3 }) {
  const threatsRef = useRef<InstancedMesh>(null)

  useFrame(({ clock }) => {
    const threats = threatsRef.current
    if (!threats) return
    const [dx, dz] = [to[0] - from[0], to[2] - from[2]]
    const length = Math.hypot(dx, dz)
    BLOCKED.lanes.forEach((aside, i) => {
      const t = (clock.elapsedTime * 0.35 + i * 0.37) % 1
      const appear = MathUtils.smoothstep(t, 0, 0.12)
      const dropped = MathUtils.smoothstep(t, 0.82, 1)
      const way = Math.min(1, t / 0.8)
      dummy.position.set(
        from[0] + dx * way - (dz / length) * aside,
        0.6 + (i % 2) * 0.8,
        from[2] + dz * way + (dx / length) * aside,
      )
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
