"use client"

import { useRef } from "react"
import { Color } from "three"

import { PIECE_COLORS, STACK_FLIGHT, STACK_ONE_WAY, STACK_SPEED, type Carrier } from "@/constants/vpn"
import type { Run, StackClock } from "@/engines/vpn/stacked"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { fallen } from "@/scenes/shared/falling"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import Tube from "@/scenes/shared/Tube"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import {
  HEAP_LABELS,
  HELD_HEAP,
  LANE_GAP,
  LINE_HEAP,
  STACK_GROUND,
  STACK_SPOTS,
  STACK_VIEW,
  STACK_WAY,
} from "./layouts/vpn"

const { laptop: Laptop, firewall: Gateway } = DEVICES
const ANCHORS = {
  you: atHeight(STACK_SPOTS.you.position, STACK_SPOTS.you.labelHeight),
  gateway: atHeight(STACK_SPOTS.gateway.position, STACK_SPOTS.gateway.labelHeight),
  ...HEAP_LABELS,
}
const COLORS = {
  first: new Color(readColor(PIECE_COLORS.first)),
  again: new Color(readColor(PIECE_COLORS.again)),
  held: new Color(readColor(PIECE_COLORS.held)),
  lost: new Color(readColor(PIECE_COLORS.lost)),
}
const TUNNEL_COLOR = readColor("layer-link")
/** The stage stretches the crossings, so what happens on arrival is shown this much later. */
const LAG = STACK_FLIGHT - STACK_ONE_WAY

const plus = ([x, y, z]: Vec3, [dx, dy, dz]: Vec3): Vec3 => [x + dx, y + dy, z + dz]

const slotIn = ({ corner, perRow, rows, gap }: typeof LINE_HEAP, slot: number) => {
  const layer = Math.floor(slot / (perRow * rows))
  const height = (Math.floor(slot / perRow) % rows) * gap
  return plus(corner, onScreen((slot % perRow) * gap, (layer * gap) / 2, height))
}

type StackStageProps = StageProps & {
  labels: readonly StageLabel[]
  carrier: Carrier
  /** Downloads at once, each one on a lane of its own unless a single TCP carries them all. */
  downloads: number
  run: Run
  /** Read on every frame. */
  clock: StackClock
  running: boolean
}

/** Downloads that cross a tunnel: the line to get in, the way, and what waits at the end for its turn. */
export default function StackStage({ labels, carrier, downloads, run, clock, running, ...stage }: StackStageProps) {
  const elementsRef = useRef<AnchoredElements>({})

  const draw = (place: PlaceCube) => {
    if (!running) return
    const { now } = clock
    let waiting = 0
    let held = 0
    for (const { again, written, leaves, arrives, freed } of run.pieces) {
      if (now >= written && now < leaves) place(slotIn(LINE_HEAP, waiting++), STACK_WAY.size, again ? COLORS.again : COLORS.first)
      if (now >= arrives + LAG && now < freed + LAG) place(slotIn(HELD_HEAP, held++), STACK_WAY.size, COLORS.held)
    }
    for (const { download, leaves, lost, again } of run.trips) {
      const way = (now - leaves) / STACK_FLIGHT
      if (way < 0 || way >= 1) continue
      const lane = carrier === "udp" ? (download - (downloads - 1) / 2) * LANE_GAP : 0
      const { from, to, lostAt } = STACK_WAY
      const at = (t: number) => plus(between(from, to, t, from[1]), onScreen(0, lane))
      if (!lost || way < lostAt) {
        place(at(way), STACK_WAY.size, again ? COLORS.again : COLORS.first)
        continue
      }
      const { drop } = fallen(((way - lostAt) * STACK_FLIGHT) / STACK_SPEED, 1, 8)
      const [x, y, z] = at(lostAt)
      if (drop < y) place([x, y - drop, z], STACK_WAY.size, COLORS.lost)
    }
  }

  return (
    <FreeCameraStage view={STACK_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={STACK_GROUND} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={STACK_SPOTS.you.position} scale={STACK_SPOTS.you.scale}>
        <Laptop />
      </group>
      <group position={STACK_SPOTS.gateway.position} scale={STACK_SPOTS.gateway.scale}>
        <Gateway />
      </group>
      <Tube from={STACK_WAY.from} to={STACK_WAY.to} color={TUNNEL_COLOR} width={STACK_WAY.width} />
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
