"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import type { Playback } from "@/engines/application/playback"
import type { LoadMessage, PlaceId } from "@/engines/arrival/page-load"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, MESSAGE, PLACE_IDS, PLACES, VIEW } from "./layouts/timeline"

const MESSAGE_COLOR = new Color(PALETTE.packet)

/** Everything beyond the house goes through its router. */
function drawMessage({ messages, index, progress }: Playback<LoadMessage>, place: PlaceCube) {
  const message = messages[index]
  if (!message) return
  const { from, to } = message
  const stops: PlaceId[] = from === "router" || to === "router" ? [from, to] : [from, "router", to]
  const crossed = progress * (stops.length - 1)
  const leg = Math.min(Math.floor(crossed), stops.length - 2)
  const [start, end] = [PLACES[stops[leg]].position, PLACES[stops[leg + 1]].position]
  place(between(start, end, crossed - leg, MESSAGE.height), MESSAGE.size, MESSAGE_COLOR)
}

type TimelineStageProps = StageProps & {
  playback: Playback<LoadMessage>
  /** Message on its way, if any. */
  current: LoadMessage | undefined
}

/** The house, the DNS server and the site, with the message that is travelling. */
export default function TimelineStage({ playback, current, ...stage }: TimelineStageProps) {
  const t = useTranslations("arrival.lab.places")
  const elementsRef = useRef<AnchoredElements>({})
  const labels = PLACE_IDS.map((id) => ({
    id,
    text: t(id),
    settled: !current || id === current.from || id === current.to,
  }))

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} current={current} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[19, 0.3, 17]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {PLACE_IDS.filter((id) => id !== "router").map((id) => (
        <Cable key={id} from={PLACES.router.position} to={PLACES[id].position} thickness={0.14} glowing />
      ))}
      {PLACE_IDS.map((id) => {
        const { kind, position, scale } = PLACES[id]
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      <Cubes draw={(place) => current && drawMessage(playback, place)} />
    </FreeCameraStage>
  )
}
