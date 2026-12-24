"use client"

import { useMemo, useRef } from "react"
import { Color } from "three"

import type { ColorToken } from "@/constants/colors"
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
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import Tube from "@/scenes/shared/Tube"
import type { StageProps } from "@/scenes/shared/types"

import { CARGO, NAMES_LAYOUT, SPY_LAYOUT, TRAVEL_HEIGHT, TUNNEL_LAYOUT, TUNNEL_WIDTH, type RouteLayout } from "./layouts/vpn"

const LAYOUTS = { tunnel: TUNNEL_LAYOUT, spy: SPY_LAYOUT, names: NAMES_LAYOUT } satisfies Record<string, RouteLayout<string>>

type RouteStageProps = StageProps & {
  layout: keyof typeof LAYOUTS
  labels: readonly StageLabel[]
  /** Whether packets go hidden along the tunnel. */
  tunnel: boolean
  /** A step that ends where it starts drops the packet there. */
  current: { from: string, to: string, color: ColorToken, sealed: boolean, caption?: string } | undefined
  /** Fraction of the way travelled, read on every frame. */
  playback: { progress: number }
}

/** A packet that goes from place to place, inside a tunnel or in plain sight. */
export default function RouteStage({ layout, labels, tunnel, current, playback, ...stage }: RouteStageProps) {
  const { view, ground, spots, roads, tunnel: stretch }: RouteLayout<string> = LAYOUTS[layout]
  const captionsRef = useRef<HTMLDivElement>(null)
  const elementsRef = useRef<AnchoredElements>({})
  const anchors = useMemo(
    () => Object.fromEntries(Object.entries(spots).map(([id, spot]) => [id, atHeight(spot.position, spot.labelHeight)])),
    [spots],
  )
  const paint = useMemo(() => new Color(readColor(current?.color ?? "packet")), [current?.color])
  const over = (id: string) => atHeight(spots[id].position, TRAVEL_HEIGHT)

  const draw = (place: PlaceCube) => {
    if (!current) return
    const { from, to, sealed } = current
    const t = playback.progress
    const size = sealed ? CARGO.sealed : CARGO.plain
    if (from === to) place(atHeight(spots[from].position, TRAVEL_HEIGHT * 2 * (1 - t)), size * (1 - t), paint)
    else place(between(spots[from].position, spots[to].position, t, TRAVEL_HEIGHT), size, paint)
  }

  const drawCaption = (place: PlaceLabel) => {
    if (!current?.caption) return
    const { from, to, caption } = current
    place(between(spots[from].position, spots[to].position, playback.progress, TRAVEL_HEIGHT + 1), caption)
  }

  return (
    <FreeCameraStage
      view={view}
      overlay={
        <>
          <StageLabels elementsRef={elementsRef} labels={labels} current={current} />
          <div ref={captionsRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
        </>
      }
      {...stage}
    >
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={[ground[0], 0.3, ground[1]]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {roads.map(([from, to]) => (
        <Cable key={`${from}:${to}`} from={spots[from].position} to={spots[to].position} />
      ))}
      {Object.entries(spots).map(([id, { kind, position, scale }]) => {
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      {tunnel &&
        stretch
          .slice(1)
          .map((id, i) => (
            <Tube key={id} from={over(stretch[i])} to={over(id)} color={readColor("layer-link")} width={TUNNEL_WIDTH} />
          ))}
      <Cubes draw={draw} />
      <MovingLabels containerRef={captionsRef} draw={drawCaption} />
    </FreeCameraStage>
  )
}
