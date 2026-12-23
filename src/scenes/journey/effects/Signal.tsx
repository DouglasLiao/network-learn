"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Object3D, type InstancedMesh } from "three"

import { SIGNAL_BARS } from "@/constants/scene"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const { bits, high, low } = SIGNAL_BARS
const dummy = new Object3D()

/** Bits crossing the cable as two signal levels. */
export default function Signal({ from: [fromX, , z], to: [toX] }: { from: Vec3, to: Vec3 }) {
  const step = (toX - fromX) / bits.length
  const barsRef = useRef<InstancedMesh>(null)

  useFrame(({ clock }) => {
    const bars = barsRef.current
    if (!bars) return
    const offset = (clock.elapsedTime * 2.5) % bits.length
    for (let i = 0; i < bits.length; i++) {
      const slot = (i + offset) % bits.length
      const height = bits[bits.length - 1 - i] === "1" ? high : low
      dummy.position.set(fromX + (slot + 0.5) * step, 0.25 + height / 2, z)
      dummy.scale.set(step * 0.86, height, 0.3)
      dummy.updateMatrix()
      bars.setMatrixAt(i, dummy.matrix)
    }
    bars.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={barsRef} args={[undefined, undefined, bits.length]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial color={PALETTE.signal} emissive={PALETTE.signal} emissiveIntensity={0.35} />
    </instancedMesh>
  )
}
