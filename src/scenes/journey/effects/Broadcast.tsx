"use client"

import { Color, MathUtils } from "three"

import { BROADCAST } from "@/constants/scene"
import Cubes from "@/scenes/shared/Cubes"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const COLOR = new Color(PALETTE.packet)
const { period, travel, size } = BROADCAST

/** One question that leaves for everyone at the same time, and rests before being asked again. */
export default function Broadcast({ from, to }: { from: Vec3, to: readonly Vec3[] }) {
  return (
    <Cubes
      draw={(place, seconds) => {
        const time = seconds % period
        if (time > travel) return
        const t = MathUtils.smoothstep(time, 0, travel)
        const visible = Math.min(1, Math.sin((time / travel) * Math.PI) * 4)
        for (const goal of to) {
          place(
            [MathUtils.lerp(from[0], goal[0], t), MathUtils.lerp(from[1], goal[1], t), MathUtils.lerp(from[2], goal[2], t)],
            size * visible,
            COLOR,
          )
        }
      }}
    />
  )
}
