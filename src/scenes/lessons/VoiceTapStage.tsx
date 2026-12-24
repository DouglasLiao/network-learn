"use client"

import { Color } from "three"

import { PACKET_TIME, SEAL_BYTES, SOUND_BYTES, TAP_TRAVEL } from "@/constants/voice"
import type { VoiceClock } from "@/engines/voice/clock"
import type { TappedPacket } from "@/engines/voice/wiretap"
import Cable from "@/scenes/shared/Cable"
import type { PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { between } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import type { StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { LISTENING, PATH_HEIGHT, PATH_SPOTS, TAP_CUBE } from "./layouts/voice"
import VoicePath from "./VoicePath"

const { laptop: Laptop } = DEVICES
const CLEAR = new Color(PALETTE.segment)
const SEALED = new Color(PALETTE.frame)
/** From Beto, who speaks, to you. */
const STOPS = (["beto", "routerB", "routerA", "ana"] as const).map((id) => PATH_SPOTS[id].position)
const LEGS = STOPS.length - 1

const sizeOf = ({ size }: TappedPacket) =>
  TAP_CUBE.small + (TAP_CUBE.big - TAP_CUBE.small) * (size / (SOUND_BYTES.fixed + SEAL_BYTES))

type VoiceTapStageProps = StageProps & {
  labels: readonly StageLabel[]
  packets: readonly TappedPacket[]
  sealed: boolean
  /** Read on every frame. */
  clock: VoiceClock
  playing: boolean
}

/** Voice that goes by a spy, who keeps a copy of each packet. Bigger packets are bigger cubes. */
export default function VoiceTapStage({ labels, packets, sealed, clock, playing, ...stage }: VoiceTapStageProps) {
  const color = sealed ? SEALED : CLEAR

  const draw = (place: PlaceCube) => {
    if (!playing) return
    for (const [i, packet] of packets.entries()) {
      const t = (clock.now - i * PACKET_TIME) / TAP_TRAVEL
      if (t < 0 || t >= 1) continue
      const leg = Math.min(LEGS - 1, Math.floor(t * LEGS))
      place(between(STOPS[leg], STOPS[leg + 1], t * LEGS - leg, PATH_HEIGHT), sizeOf(packet), color)
      if (t >= 0.5) place(between(LISTENING.tap, LISTENING.position, (t - 0.5) * 2, PATH_HEIGHT), sizeOf(packet) * TAP_CUBE.copy, color)
    }
  }

  return (
    <VoicePath labels={labels} draw={draw} {...stage}>
      <Cable from={LISTENING.tap} to={LISTENING.position} />
      <group position={LISTENING.position} scale={0.75}>
        <Laptop />
      </group>
    </VoicePath>
  )
}
