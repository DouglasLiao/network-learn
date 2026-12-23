"use client"

import { useMemo } from "react"
import { Color, MathUtils } from "three"

import type { ColorToken } from "@/constants/colors"
import { PULSE_SPEED } from "@/constants/scene"
import { readColor } from "@/lib/colors"
import Cubes from "@/scenes/shared/Cubes"
import type { Vec3 } from "@/scenes/shared/types"

type PulsesProps = { from: Vec3, to: Vec3, color: ColorToken, count: number, size: number }

/** Small cubes in a row between two points. They shrink at both ends instead of popping in and out. */
export default function Pulses({ from, to, color, count, size }: PulsesProps) {
  const paint = useMemo(() => new Color(readColor(color)), [color])
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]
  const speed = PULSE_SPEED / Math.hypot(dx, dy, dz)

  return (
    <Cubes
      draw={(place, seconds) => {
        for (let i = 0; i < count; i++) {
          const t = (seconds * speed + i / count) % 1
          const visible = MathUtils.clamp(Math.sin(t * Math.PI) * 4, 0, 1)
          place([from[0] + dx * t, from[1] + dy * t, from[2] + dz * t], size * visible, paint)
        }
      }}
    />
  )
}
