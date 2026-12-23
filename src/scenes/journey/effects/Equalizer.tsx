"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group } from "three"

import { EQUALIZER } from "@/constants/scene"
import Block from "@/scenes/shared/Block"
import { FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const { bars, gap, width, low, high } = EQUALIZER
const SLOTS = Array.from({ length: bars }, (_, i) => i)

/** Bars that rise and fall like a voice. Two waves out of step keep them from looking like a pattern. */
export default function Equalizer({ center }: { center: Vec3 }) {
  const barsRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    barsRef.current?.children.forEach((bar, i) => {
      const level = Math.abs(Math.sin(time * 5.3 + i * 1.7) * Math.sin(time * 1.9 + i * 0.6))
      bar.scale.y = low + (high - low) * level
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
