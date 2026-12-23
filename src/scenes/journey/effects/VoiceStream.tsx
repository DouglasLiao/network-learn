"use client"

import { Color, MathUtils } from "three"

import { VOICE } from "@/constants/scene"
import Cubes from "@/scenes/shared/Cubes"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const SOUND = new Color(PALETTE.packet)
const LOST = new Color(PALETTE.threat)
const { count, period, size, lostEvery, lostAt, fall, arc } = VOICE

/** Pieces of voice in a steady rhythm. Some fall on the way, and the others go on without looking back. */
export default function VoiceStream({ from, to }: { from: Vec3, to: Vec3 }) {
  return (
    <Cubes
      draw={(place, seconds) => {
        for (let i = 0; i < count; i++) {
          const t = (seconds / period + i / count) % 1
          const dropped = i % lostEvery === 1 ? MathUtils.clamp((t - lostAt) / fall, 0, 1) : 0
          // A lost piece stops moving forward and falls.
          const way = dropped > 0 ? lostAt : t
          const visible = Math.min(1, Math.sin(t * Math.PI) * 6) * (1 - dropped)
          place(
            [
              MathUtils.lerp(from[0], to[0], way),
              MathUtils.lerp(from[1], to[1], way) + Math.sin(way * Math.PI) * arc - dropped ** 2 * arc,
              MathUtils.lerp(from[2], to[2], way),
            ],
            size * visible,
            dropped > 0 ? LOST : SOUND,
          )
        }
      }}
    />
  )
}
