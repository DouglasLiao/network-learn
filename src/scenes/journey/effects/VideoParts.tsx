"use client"

import { Color } from "three"

import { VIDEO_PARTS } from "@/constants/scene"
import Cubes from "@/scenes/shared/Cubes"
import { between } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const { period, sizes, arc } = VIDEO_PARTS
const COLOR = new Color(PALETTE.packet)

/** Parts of a video on their way. Their size falls and rises again, as the quality does when the network changes. */
export default function VideoParts({ from, to }: { from: Vec3, to: Vec3 }) {
  return (
    <Cubes
      draw={(place, seconds) => {
        sizes.forEach((size, i) => {
          const t = (((seconds / period - i / sizes.length) % 1) + 1) % 1
          const height = from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * arc
          place(between(from, to, t, height), size * Math.min(1, Math.sin(t * Math.PI) * 5), COLOR)
        })
      }}
    />
  )
}
