"use client"

import { useRef } from "react"
import { Color } from "three"

import { DISTANCES, LINK_RATE, OPENING_TRIPS, PHASE_COLORS, type DistanceId } from "@/constants/video"
import { phaseAt, type FetchClock, type Fetching } from "@/engines/video/fetching"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { FETCH_VIEW, FLOW, SERVER_SCALE, SERVERS, VIEWER } from "./layouts/video"

const { server: Server, tv: Television } = DEVICES
const ANCHORS = {
  tv: atHeight(VIEWER.position, -1.1),
  ...Object.fromEntries(DISTANCES.map(({ id }) => [id, atHeight(SERVERS[id], 3.3)])),
}
const COLORS = {
  open: new Color(readColor(PHASE_COLORS.open)),
  ask: new Color(readColor(PHASE_COLORS.ask)),
  send: new Color(readColor(PHASE_COLORS.send)),
}

type FetchStageProps = StageProps & {
  labels: readonly StageLabel[]
  distance: DistanceId
  fetching: Fetching
  /** Read on every frame. */
  clock: FetchClock
  running: boolean
}

/** One television and three servers at different distances. Only the chosen one answers. */
export default function FetchStage({ labels, distance, fetching, clock, running, ...stage }: FetchStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const server = SERVERS[distance]
  const length = Math.hypot(server[0] - VIEWER.position[0], server[2] - VIEWER.position[2])

  const draw = (place: PlaceCube, seconds: number) => {
    const phase = running ? phaseAt(fetching, clock.now) : undefined
    if (!phase) return
    const { kind, start, end, rate } = phase
    if (kind === "send") {
      // The fuller the link, the closer the cubes.
      const count = Math.max(1, Math.round((length * FLOW.perUnit * rate) / LINK_RATE))
      for (let i = 0; i < count; i++) {
        const t = ((seconds * FLOW.speed) / length + i / count) % 1
        place(between(server, VIEWER.position, t, FLOW.height), FLOW.size, COLORS.send)
      }
      return
    }
    const trips = kind === "open" ? OPENING_TRIPS : 1
    const way = (((clock.now - start) / (end - start)) * trips) % 1
    place(
      between(VIEWER.position, server, way < 0.5 ? way * 2 : 2 - way * 2, FLOW.height),
      FLOW.message,
      COLORS[kind],
    )
  }

  return (
    <FreeCameraStage view={FETCH_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[18.4, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {DISTANCES.map(({ id }) => (
        <group key={id} position={SERVERS[id]} scale={SERVER_SCALE}>
          <Server />
        </group>
      ))}
      <Cable from={server} to={VIEWER.position} thickness={FLOW.rail} />
      <group position={VIEWER.position} scale={VIEWER.scale}>
        <Television />
      </group>
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
