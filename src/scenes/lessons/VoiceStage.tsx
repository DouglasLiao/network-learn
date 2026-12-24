"use client"

import { useRef } from "react"
import { Color, MathUtils } from "three"

import { FATES, PACKET_TIME } from "@/constants/voice"
import type { VoiceClock } from "@/engines/voice/clock"
import type { VoicePacket } from "@/engines/voice/playout"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import Equalizer from "@/scenes/shared/Equalizer"
import { fallen } from "@/scenes/shared/falling"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { LISTENER, SHELF, SHELF_TRAY, SPEAKER, TRIP, VOICE_VIEW } from "./layouts/voice"

const { phone: Phone } = DEVICES
const ANCHORS = { ana: atHeight(SPEAKER, -0.9), beto: atHeight(LISTENER, -0.9), shelf: onScreen(2.64, 2.2) }
const ON_THE_WAY = new Color(PALETTE.packet)
const COLORS = {
  heard: new Color(readColor(FATES.heard.color)),
  recovered: new Color(readColor(FATES.recovered.color)),
  late: new Color(readColor(FATES.late.color)),
  lost: new Color(readColor(FATES.lost.color)),
}
/** Milliseconds that a late packet stays in sight before being thrown away. */
const FAREWELL = 120

const slotAt = (slot: number): Vec3 => {
  const [dx, , dz] = onScreen((slot % SHELF.perRow) * SHELF.right, 0)
  const [x, y, z] = SHELF.corner
  return [x + dx, y + Math.floor(slot / SHELF.perRow) * SHELF.up, z + dz]
}

type VoiceStageProps = StageProps & {
  labels: readonly StageLabel[]
  packets: readonly VoicePacket[]
  /** Read on every frame. */
  clock: VoiceClock
  playing: boolean
}

/** Pieces of speech that cross the network and wait on a shelf for their turn to be heard. */
export default function VoiceStage({ labels, packets, clock, playing, ...stage }: VoiceStageProps) {
  const elementsRef = useRef<AnchoredElements>({})

  const draw = (place: PlaceCube) => {
    if (!playing) return
    const { now } = clock
    let waiting = 0
    for (const { sent, arrives, dropped, ready, plays, fate } of packets) {
      if (now < sent) continue
      const way = (now - sent) / (arrives - sent)
      if (way < (dropped ? TRIP.lostAt : 1)) {
        place(along(way), TRIP.size, ON_THE_WAY)
      } else if (dropped) {
        const { drop } = fallen(((way - TRIP.lostAt) * (arrives - sent)) / clock.rate, 1)
        const [x, y, z] = along(TRIP.lostAt)
        if (drop < y) place([x, y - drop, z], TRIP.size, COLORS.lost)
      }
      // The place on the shelf is taken by what arrived, even if it still waits for the ones before it.
      const here = dropped ? ready : arrives
      const leaves = fate === "late" ? Math.max(plays, ready ?? 0) + FAREWELL : plays
      if (here !== null && now >= here && now < leaves) place(slotAt(waiting++), SHELF.size, COLORS[fate])
    }
  }

  const soundNow = () => {
    if (!playing) return false
    const playedNow = packets.find(({ plays }) => clock.now >= plays && clock.now < plays + PACKET_TIME)
    return playedNow?.fate === "heard" || playedNow?.fate === "recovered"
  }

  return (
    <FreeCameraStage view={VOICE_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[16.6, 0.3, 8]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={SPEAKER}>
        <Phone />
      </group>
      <group position={LISTENER}>
        <Phone />
      </group>
      <Block size={SHELF_TRAY.size} position={SHELF_TRAY.center} rotation={FACING_CAMERA} color={PALETTE.dark} />
      <Equalizer center={atHeight(LISTENER, 3.8)} hasSound={soundNow} />
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}

const along = (t: number): Vec3 => [
  MathUtils.lerp(TRIP.from[0], TRIP.to[0], t),
  TRIP.from[1],
  MathUtils.lerp(TRIP.from[2], TRIP.to[2], t),
]
