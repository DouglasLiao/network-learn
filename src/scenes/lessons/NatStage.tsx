"use client"

import { useMemo } from "react"
import { Color } from "three"

import { PATH_TONES } from "@/constants/voice"
import { isOpen, type PathState, type PathStep } from "@/engines/voice/traversal"
import { readColor } from "@/lib/colors"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import type { PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import type { StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { GATE_SIZE, GATES, PATH_CUBE, PATH_HEIGHT, PATH_SPOTS, SERVER_SCALE } from "./layouts/voice"
import VoicePath from "./VoicePath"

const { server: Server } = DEVICES
const [thickness, height, depth] = GATE_SIZE
/** An open gate lies on the ground. */
const OPEN_HEIGHT = 0.14

type NatStageProps = StageProps & {
  labels: readonly StageLabel[]
  state: PathState
  current: PathStep | undefined
  /** Fraction of the way travelled, read on every frame. */
  playback: { progress: number }
}

/** Two houses whose routers only let in answers. A gate shows whether the voice of the other side would pass now. */
export default function NatStage({ labels, state, current, playback, ...stage }: NatStageProps) {
  const paint = useMemo(() => new Color(readColor(PATH_TONES[current?.tone ?? "voice"])), [current?.tone])

  const draw = (place: PlaceCube) => {
    if (!current) return
    const { from, to } = current
    const t = playback.progress
    if (from === to) {
      // Refused at the gate of a router that sent nothing, and at the middle of the way when there is nowhere to go.
      place(atHeight(from === "routerA" ? GATES.ana : GATES.beto, PATH_HEIGHT * 2 * (1 - t)), PATH_CUBE * (1 - t), paint)
    } else {
      place(between(PATH_SPOTS[from].position, PATH_SPOTS[to].position, t, PATH_HEIGHT), PATH_CUBE, paint)
    }
  }

  return (
    <VoicePath labels={labels} draw={draw} {...stage}>
      <Cable from={PATH_SPOTS.routerA.position} to={PATH_SPOTS.server.position} />
      <Cable from={PATH_SPOTS.routerB.position} to={PATH_SPOTS.server.position} />
      <group position={PATH_SPOTS.server.position} scale={SERVER_SCALE}>
        <Server />
      </group>
      {(["ana", "beto"] as const).map((who) => {
        const open = isOpen(state, who)
        const tall = open ? OPEN_HEIGHT : height
        return (
          <Block
            key={who}
            size={[thickness, tall, depth]}
            position={atHeight(GATES[who], tall / 2)}
            rotation={FACING_CAMERA}
            color={open ? PALETTE.led : PALETTE.threat}
          />
        )
      })}
    </VoicePath>
  )
}
