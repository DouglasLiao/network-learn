"use client"

import { useMemo, useRef } from "react"
import { Color, Vector3 } from "three"

import { FLIGHT_COLORS, type FlightTone } from "@/constants/ping"
import type { Flight } from "@/engines/ping/flight"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { pointAlong } from "./layouts/ping-path"
import { FILTER_LAYOUT, FLOW, LAN_LAYOUT, type FlowLayout } from "./layouts/ping-flow"

const LAYOUTS: Record<"lan" | "filter", FlowLayout<string>> = { lan: LAN_LAYOUT, filter: FILTER_LAYOUT }
const COLORS = Object.fromEntries(
  Object.entries(FLIGHT_COLORS).map(([tone, token]) => [tone, new Color(readColor(token))]),
) as Record<FlightTone, Color>
const NO_FLIGHTS: readonly Flight<string>[] = []

type PingFlowStageProps = StageProps & {
  layout: keyof typeof LAYOUTS
  labels: readonly StageLabel[]
  /** Devices drawn as turned off. */
  off?: readonly string[]
  flights?: readonly Flight<string>[]
  /** Fraction of the step that passed, read on every frame. */
  playback: { progress: number }
}

/** Messages that go from place to place, many at once if needed, and fall where they are dropped. */
export default function PingFlowStage({
  layout,
  labels,
  off = [],
  flights = NO_FLIGHTS,
  playback,
  ...stage
}: PingFlowStageProps) {
  const { view, plates, spots, roads } = LAYOUTS[layout]
  const elementsRef = useRef<AnchoredElements>({})
  const anchors = useMemo(
    () => Object.fromEntries(Object.entries(spots).map(([id, spot]) => [id, atHeight(spot.position, spot.labelHeight)])),
    [spots],
  )
  const ways = useMemo(() => {
    const span = 1 - Math.max(0, ...flights.map(({ start = 0 }) => start))
    return flights.map(({ path, tone, lost = false, start = 0 }) => ({
      points: path.map((id) => new Vector3(...atHeight(spots[id].position, FLOW.height))),
      color: COLORS[tone],
      lost,
      start,
      span,
    }))
  }, [flights, spots])

  const draw = (place: PlaceCube) => {
    for (const { points, color, lost, start, span } of ways) {
      const t = (playback.progress - start) / span
      if (t < 0 || t >= 1) continue
      const travel = lost ? 1 - FLOW.fall : 1
      const [x, y, z] = pointAlong(points, Math.min(1, t / travel))
      const fallen = Math.max(0, (t - travel) / FLOW.fall)
      place([x, y * (1 - fallen), z], FLOW.size * (1 - fallen), color)
    }
  }

  return (
    <FreeCameraStage view={view} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      {plates.map(({ position, size }, i) => (
        <Block key={i} size={size} position={position} rotation={FACING_CAMERA} color={PALETTE.plate} />
      ))}
      {roads.map(([from, to]) => (
        <Cable
          key={`${from}:${to}`}
          from={spots[from].position}
          to={spots[to].position}
          color={off.includes(to) ? PALETTE.dark : PALETTE.cable}
        />
      ))}
      {Object.entries(spots).map(([id, { kind, position, scale, }]) => {
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
