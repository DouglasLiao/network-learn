"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import { HIDDEN_SCALE, MAIL } from "@/constants/scene"
import Envelope from "@/scenes/shared/Envelope"
import type { Vec3 } from "@/scenes/shared/types"

const { piled, turn, size, fallHeight } = MAIL
const SLOTS = Array.from({ length: piled }, (_, i) => i)
/** Turns that the full pile waits for the reader. */
const REST = 2

/** Letters that fall one over the other, until the reader takes them all. */
export default function MailPile({ center: [x, y, z] }: { center: Vec3 }) {
  const lettersRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    const time = (clock.elapsedTime / turn) % (piled + REST)
    const taken = MathUtils.smoothstep(time, piled + REST - 0.4, piled + REST)
    lettersRef.current?.children.forEach((letter, i) => {
      const fall = MathUtils.smoothstep(time, i, i + 0.5)
      letter.position.y = i * 0.24 + (1 - fall) * fallHeight
      letter.scale.setScalar(Math.max(HIDDEN_SCALE, size * Math.min(1, fall * 4) * (1 - taken)))
    })
  })

  return (
    <group position={[x, y, z]} rotation={[0, Math.PI / 4, 0]}>
      <group ref={lettersRef}>
        {SLOTS.map((slot) => (
          <group key={slot} rotation={[-Math.PI / 2, 0, (slot % 3) * 0.12]}>
            <Envelope />
          </group>
        ))}
      </group>
    </group>
  )
}
