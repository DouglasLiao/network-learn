"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group } from "three"

import { EQUALIZER } from "@/constants/scene"

import Block from "./Block"
import { FACING_CAMERA } from "./isometric"
import { PALETTE } from "./palette"
import type { Vec3 } from "./types"

const { bars, gap, width, low, high } = EQUALIZER
const SLOTS = Array.from({ length: bars }, (_, i) => i)

type EqualizerProps = {
  center: Vec3
  /** Asked on every frame. The bars lie flat in silence. */
  hasSound?: () => boolean
}

/** Bars that rise and fall like a voice. Two waves out of step keep them from looking like a pattern. */
export default function Equalizer({ center, hasSound }: EqualizerProps) {
  const barsRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    const loud = hasSound?.() ?? true
    barsRef.current?.children.forEach((bar, i) => {
      const level = Math.abs(Math.sin(time * 5.3 + i * 1.7) * Math.sin(time * 1.9 + i * 0.6))
      bar.scale.y = loud ? low + (high - low) * level : low
    })
  })

  return (
    <group position={center} rotation={FACING_CAMERA}>
      <group ref={barsRef}>
        {SLOTS.map((slot) => (
          <group key={slot} position={[(slot - (bars - 1) / 2) * gap, 0, -0.8]}>
            <Block size={[width, 1, width]} color={PALETTE.screen} outlined={false} glowing />
          </group>
        ))}
      </group>
    </group>
  )
}
