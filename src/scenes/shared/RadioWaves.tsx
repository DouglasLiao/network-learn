"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { DoubleSide, type Group, type Mesh, type MeshBasicMaterial, type RingGeometry } from "three"

import { HIDDEN_SCALE, RADIO_WAVES } from "@/constants/scene"

import { PALETTE } from "./palette"
import type { Vec3 } from "./types"

const { count, reach: usualReach, period, thickness } = RADIO_WAVES
const RINGS = Array.from({ length: count }, (_, i) => i / count)

type RadioWavesProps = {
  center: Vec3
  height: number
  color?: string
  reach?: number
}

/** Rings that spread from an antenna in every direction, because the air reaches everyone nearby. */
export default function RadioWaves({ center: [x, , z], height, color = PALETTE.signal, reach = usualReach }: RadioWavesProps) {
  const ringsRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    ringsRef.current?.children.forEach((child, i) => {
      const age = (clock.elapsedTime / period + RINGS[i]) % 1
      const { scale, material } = child as Mesh<RingGeometry, MeshBasicMaterial>
      scale.setScalar(Math.max(HIDDEN_SCALE, age * reach))
      material.opacity = (1 - age) * 0.8
    })
  })

  return (
    <group ref={ringsRef} position={[x, height, z]}>
      {RINGS.map((phase) => (
        <mesh key={phase} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[1 - thickness, 1, 64]} />
          <meshBasicMaterial color={color} transparent depthWrite={false} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}
