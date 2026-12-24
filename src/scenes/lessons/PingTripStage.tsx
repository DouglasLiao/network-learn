"use client"

import { useMemo, useRef } from "react"
import { Line } from "@react-three/drei"
import { Color, Vector3 } from "three"

import type { TripMedium } from "@/constants/ping"
import { bitsAt, type Trip, type TripClock } from "@/engines/ping/trip"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { pointAlong } from "./layouts/ping-path"
import {
  BITS,
  SATELLITES,
  SERVER_SCALE,
  TRIP_ENDS,
  TRIP_LABEL_HEIGHTS,
  TRIP_PATHS,
  TRIP_PLATE,
  TRIP_VIEW,
  WAY_LABELS,
} from "./layouts/ping-trip"

const { laptop: Laptop, server: Server } = DEVICES
const REQUEST = new Color(PALETTE.packet)
const REPLY = new Color(PALETTE.legitimate)

function Satellite({ position }: { position: Vec3 }) {
  return (
    <group position={position} rotation={FACING_CAMERA}>
      <Block size={[0.7, 0.6, 0.6]} color={PALETTE.server} />
      {[-1, 1].map((side) => (
        <Block key={side} size={[1, 0.08, 0.7]} position={[side * 0.95, 0, 0]} color={PALETTE.coreRouter} />
      ))}
    </group>
  )
}

type PingTripStageProps = StageProps & {
  labels: readonly StageLabel[]
  medium: TripMedium
  trip: Trip
  /** Read on every frame. */
  clock: TripClock
  playing: boolean
}

/** The bits of a ping on a single link, over the ground or by satellite. A long row means that they are slow to leave. */
export default function PingTripStage({ labels, medium, trip, clock, playing, ...stage }: PingTripStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const path = TRIP_PATHS[medium]
  const points = useMemo(() => path.map((point) => new Vector3(...point)), [path])
  const anchors = useMemo(
    () => ({
      client: atHeight(TRIP_ENDS.client, TRIP_LABEL_HEIGHTS.client),
      server: atHeight(TRIP_ENDS.server, TRIP_LABEL_HEIGHTS.server),
      way: WAY_LABELS[medium],
    }),
    [medium],
  )

  const draw = (place: PlaceCube) => {
    const bits = playing && bitsAt(trip, clock.now)
    if (!bits) return
    const { coming, first, last } = bits
    const color = coming ? REPLY : REQUEST
    const put = (share: number) => place(pointAlong(points, coming ? 1 - share : share), BITS.size, color)
    for (let share = first; share > last; share -= 1 / BITS.pieces) put(share)
    // Even the shortest packet has to be seen.
    put(first)
  }

  return (
    <FreeCameraStage view={TRIP_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={TRIP_PLATE.size} position={TRIP_PLATE.position} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={TRIP_ENDS.client} scale={0.85}>
        <Laptop />
      </group>
      <group position={TRIP_ENDS.server} scale={SERVER_SCALE}>
        <Server />
      </group>
      <Line points={points} color={PALETTE.signal} lineWidth={2} />
      {SATELLITES[medium].map((position, i) => (
        <Satellite key={i} position={position} />
      ))}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
