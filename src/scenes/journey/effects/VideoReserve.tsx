"use client"

import { Color, MathUtils } from "three"

import { VIDEO_RESERVE } from "@/constants/scene"
import { readColor } from "@/lib/colors"
import Cubes from "@/scenes/shared/Cubes"
import { between } from "@/scenes/shared/isometric"
import type { Vec3 } from "@/scenes/shared/types"

const { count, size, drain, fill, low } = VIDEO_RESERVE
const COLOR = new Color(readColor("chart-violet"))

/** Parts in store, between two points. They go one by one to the screen, and come back in a burst. */
export default function VideoReserve({ from, to }: { from: Vec3, to: Vec3 }) {
  return (
    <Cubes
      draw={(place, seconds) => {
        const time = seconds % (drain + fill)
        const stored =
          time < drain
            ? MathUtils.lerp(count, low, time / drain)
            : MathUtils.lerp(low, count, (time - drain) / fill)
        for (let i = 0; i < count; i++) {
          const visible = MathUtils.clamp(stored - i, 0, 1) * size
          // At the end nearest to the screen, the store is never empty.
          place(between(to, from, i / (count - 1), from[1] + visible / 2), visible, COLOR)
        }
      }}
    />
  )
}
