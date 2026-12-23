"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import { HIDDEN_SCALE, MAIL } from "@/constants/scene"
import Envelope from "@/scenes/shared/Envelope"
import { FACING_CAMERA } from "@/scenes/shared/isometric"
import type { Vec3 } from "@/scenes/shared/types"

const { waiting, turn, step, size } = MAIL
const SLOTS = Array.from({ length: waiting }, (_, i) => i)

/** Letters in line. At every turn, the first one is taken and the others move up. */
export default function MailQueue({ from, to }: { from: Vec3, to: Vec3 }) {
  const lettersRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime / turn
    // Everybody moves at once, in the first part of the turn, and then waits.
    const moved = Math.floor(time) + MathUtils.smoothstep(time % 1, 0, step)
    lettersRef.current?.children.forEach((letter, i) => {
      const t = ((i + moved) % waiting) / (waiting - 1)
      const place = Math.min(1, t)
      letter.position.set(
        MathUtils.lerp(from[0], to[0], place),
        MathUtils.lerp(from[1], to[1], place) + 0.1,
        MathUtils.lerp(from[2], to[2], place),
      )
      const visible = Math.min(1, t * 6 + 0.05, Math.max(0, 1 + (1 - t) * (waiting - 1)))
      letter.scale.setScalar(Math.max(HIDDEN_SCALE, size * visible))
    })
  })

  return (
    <group ref={lettersRef}>
      {SLOTS.map((slot) => (
        <group key={slot} rotation={FACING_CAMERA}>
          <Envelope />
        </group>
      ))}
    </group>
  )
}
