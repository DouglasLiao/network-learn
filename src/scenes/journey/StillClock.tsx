"use client"

import { useFrame } from "@react-three/fiber"

import { STILL_TIME } from "@/constants/scene"

/**
 * Holds the clock that every effect of the map follows. Always in the scene, and first, because frames are drawn in
 * the order in which the parts arrived: mounted later, it would hold the clock after the effects had read it.
 */
export default function StillClock({ still }: { still: boolean }) {
  useFrame(({ clock }, delta) => {
    // Right after the page opens, some effects have nothing to show yet.
    if (still) clock.elapsedTime = Math.max(STILL_TIME, clock.elapsedTime - delta)
  })
  return null
}
