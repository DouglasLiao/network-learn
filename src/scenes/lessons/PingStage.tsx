"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import { MESSAGES, PLACE_IDS, type MessageKind } from "@/constants/ping"
import type { Playback } from "@/engines/application/playback"
import type { Leg } from "@/engines/ping/probe"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import MovingLabels, { type PlaceLabel } from "@/scenes/shared/MovingLabels"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, LOSS, MESSAGE, PLACE_LAYOUT, VIEW } from "./layouts/ping"

const COLORS = Object.fromEntries(
  Object.entries(MESSAGES).map(([kind, { color }]) => [kind, new Color(readColor(color))]),
) as Record<MessageKind, Color>
const LOST_COLOR = new Color(PALETTE.threat)

/** Position of the message and how much of it is left, from 1 to 0 as it falls. */
function locate({ messages, index, progress }: Playback<Leg>) {
  const leg = messages[index]
  if (!leg) return null
  const [from, to] = [PLACE_LAYOUT[leg.from].position, PLACE_LAYOUT[leg.to].position]
  const fall = leg.lost ? Math.max(0, (progress - LOSS.at) / (1 - LOSS.at)) : 0
  const along = leg.lost ? Math.min(progress, LOSS.at) : progress
  return { leg, fall, position: between(from, to, along, MESSAGE.height - fall * LOSS.drop) }
}

function drawMessage(playback: Playback<Leg>, place: PlaceCube) {
  const message = locate(playback)
  if (!message) return
  const { leg, fall, position } = message
  place(position, MESSAGE.size * (1 - fall), fall > 0 ? LOST_COLOR : COLORS[leg.kind])
}

function labelMessage(playback: Playback<Leg>, place: PlaceLabel) {
  const message = locate(playback)
  if (!message || message.fall > 0) return
  place(atHeight(message.position, MESSAGE.labelHeight), `TTL ${message.leg.ttl}`)
}

type PingStageProps = StageProps & {
  playback: Playback<Leg>
  /** Message on its way, if any. */
  current: Leg | undefined
  /** Name shown over the server. */
  target?: string
  /** Nobody has the address, so there is no computer at the end. */
  empty?: boolean
}

/** The way from the reader's computer to the target, router by router, with the message that is crossing it. */
export default function PingStage({ playback, current, target, empty = false, ...stage }: PingStageProps) {
  const t = useTranslations("ping-shared.lab.places")
  const elementsRef = useRef<AnchoredElements>({})
  const messageLabelsRef = useRef<HTMLDivElement>(null)

  const labels = PLACE_IDS.map((id) => ({
    id,
    text: (id === "server" && target) || t(id),
    settled: !current || id === current.from || id === current.to,
  }))
  const present = PLACE_IDS.filter((id) => id !== "server" || !empty)

  return (
    <FreeCameraStage
      view={VIEW}
      overlay={
        <>
          <StageLabels elementsRef={elementsRef} labels={labels} current={current} />
          <div ref={messageLabelsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
        </>
      }
      {...stage}
    >
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[21, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {present.slice(1).map((id, i) => (
        <Cable
          key={id}
          from={PLACE_LAYOUT[PLACE_IDS[i]].position}
          to={PLACE_LAYOUT[id].position}
          thickness={0.14}
          glowing
        />
      ))}
      {present.map((id) => {
        const { kind, position, scale } = PLACE_LAYOUT[id]
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      <Cubes draw={(place) => current && drawMessage(playback, place)} />
      <MovingLabels containerRef={messageLabelsRef} draw={(place) => current && labelMessage(playback, place)} />
    </FreeCameraStage>
  )
}
