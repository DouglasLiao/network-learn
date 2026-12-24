"use client"

import { useMemo, useRef } from "react"
import { Color } from "three"

import { CALL_COLORS, type CallParty, type CallTone, type PhonePlace } from "@/constants/voice"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import RadioWaves from "@/scenes/shared/RadioWaves"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { CALL_HEIGHTS, CALL_SPOTS, CALL_VIEW, EMPTY_LABEL_HEIGHT, SERVER_SCALE, TALK } from "./layouts/voice"

const isEmpty = (id: string, place: PhonePlace | null) => (id === "home" || id === "work") && id !== place

/** Names go over the devices, or on the ground where there is none. */
const anchorsFor = (place: PhonePlace | null) =>
  Object.fromEntries(
    Object.entries(CALL_SPOTS).map(([id, { position, labelHeight }]) => [
      id,
      atHeight(position, isEmpty(id, place) ? EMPTY_LABEL_HEIGHT : labelHeight),
    ]),
  )
const { phone: Phone, server: Server } = DEVICES
const VOICE = new Color(PALETTE.segment)

type CallStageProps = StageProps & {
  labels: readonly StageLabel[]
  /** Where the phone of the callee is on. */
  place: PhonePlace | null
  ringing: boolean
  talking: boolean
  current: { from: CallParty, to: CallParty, tone: CallTone } | undefined
  /** Fraction of the way travelled, read on every frame. */
  playback: { progress: number }
}

/** Two phones and the server between them. The messages may go through it; the voice never does. */
export default function CallStage({ labels, place, ringing, talking, current, playback, ...stage }: CallStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const paint = useMemo(() => new Color(readColor(CALL_COLORS[current?.tone ?? "ask"])), [current?.tone])
  const anchors = useMemo(() => anchorsFor(place), [place])
  const callee = CALL_SPOTS[place ?? "home"].position
  const spotOf = (party: CallParty) => (party === "beto" ? callee : CALL_SPOTS[party].position)

  const draw = (put: PlaceCube, seconds: number) => {
    if (current) {
      put(between(spotOf(current.from), spotOf(current.to), playback.progress, CALL_HEIGHTS.message), 0.65, paint)
    }
    if (!talking) return
    const caller = CALL_SPOTS.ana.position
    for (let i = 0; i < TALK.count; i++) {
      const t = (seconds * TALK.speed + i / TALK.count) % 1
      const size = TALK.size * Math.min(1, Math.sin(t * Math.PI) * 4)
      put(between(caller, callee, t, CALL_HEIGHTS.voice + TALK.apart), size, VOICE)
      put(between(callee, caller, t, CALL_HEIGHTS.voice - TALK.apart), size, VOICE)
    }
  }

  return (
    <FreeCameraStage view={CALL_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} current={current} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={[16.6, 0.3, 10.5]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={CALL_SPOTS.ana.position}>
        <Phone />
      </group>
      <group position={CALL_SPOTS.sip.position} scale={SERVER_SCALE}>
        <Server />
      </group>
      {(["home", "work"] as const).map((id) => (
        <Block
          key={id}
          size={[2.6, 0.1, 2.6]}
          position={atHeight(CALL_SPOTS[id].position, 0.05)}
          color={id === place ? PALETTE.homeRouter : PALETTE.dark}
        />
      ))}
      {place && (
        <group position={callee}>
          <Phone />
        </group>
      )}
      {ringing && <RadioWaves center={callee} height={1.2} color={PALETTE.packet} reach={3} />}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
