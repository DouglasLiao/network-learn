"use client"

import { useRef } from "react"
import { Color } from "three"

import { SIZE_PERIOD } from "@/constants/video"
import type { SizeClock } from "@/engines/video/sizes"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { SIZE_BARS, SIZE_TRIP, SIZES_OBSERVER, SIZES_SERVER, SIZES_TV, SIZES_VIEW } from "./layouts/video"

const { server: Server, "core-router": Router, tv: Television } = DEVICES
const ANCHORS = {
  server: atHeight(SIZES_SERVER.position, 3.6),
  observer: atHeight(SIZES_OBSERVER, 3.2),
  tv: atHeight(SIZES_TV.position, 3.4),
}
const PART = new Color(PALETTE.packet)
const CATALOG = readColor("chart-violet")

/** Bar on the ground in front of the observer. */
function SizeBar({ slot, side, size, color }: { slot: number, side: 0 | 1, size: number, color: string }) {
  const height = size * SIZE_BARS.perKilobyte
  const [x, , z] = onScreen(SIZE_BARS.start + slot * SIZE_BARS.gap + side * SIZE_BARS.width, SIZE_BARS.down)
  return (
    <Block
      size={[SIZE_BARS.width, height, SIZE_BARS.width]}
      position={[x, height / 2, z]}
      rotation={FACING_CAMERA}
      color={color}
      outlined={false}
    />
  )
}

type SizesStageProps = StageProps & {
  labels: readonly StageLabel[]
  /** Size of each part on the network, and of those of the film being compared. */
  sizes: readonly number[]
  film: readonly number[]
  /** How many parts already went by the observer. */
  seen: number
  /** Read on every frame. */
  clock: SizeClock
  running: boolean
}

/** Closed boxes that go by an observer, who can only write down how large each one is. */
export default function SizesStage({ labels, sizes, film, seen, clock, running, ...stage }: SizesStageProps) {
  const elementsRef = useRef<AnchoredElements>({})

  const draw = (place: PlaceCube) => {
    if (!running) return
    const part = Math.floor(clock.now / SIZE_PERIOD)
    if (part >= sizes.length) return
    const size = SIZE_TRIP.smallest + sizes[part] * SIZE_TRIP.perKilobyte
    place(between(SIZES_SERVER.position, SIZES_TV.position, clock.now / SIZE_PERIOD - part, SIZE_TRIP.height), size, PART)
  }

  return (
    <FreeCameraStage view={SIZES_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[18.4, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <Cable from={SIZES_SERVER.position} to={SIZES_TV.position} />
      <group position={SIZES_SERVER.position} scale={SIZES_SERVER.scale}>
        <Server />
      </group>
      <group position={SIZES_OBSERVER}>
        <Router />
      </group>
      <group position={SIZES_TV.position} scale={SIZES_TV.scale}>
        <Television />
      </group>
      {film.map((size, slot) => (
        <SizeBar key={slot} slot={slot} side={1} size={size} color={CATALOG} />
      ))}
      {sizes.slice(0, seen).map((size, slot) => (
        <SizeBar key={slot} slot={slot} side={0} size={size} color={PALETTE.packet} />
      ))}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
