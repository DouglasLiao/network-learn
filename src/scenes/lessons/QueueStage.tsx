"use client"

import { useRef } from "react"
import { Color } from "three"

import { QUEUE_TRAVEL, TRAFFIC } from "@/constants/voice"
import type { VoiceClock } from "@/engines/voice/clock"
import type { QueuedPacket } from "@/engines/voice/queue"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { fallen } from "@/scenes/shared/falling"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import {
  LINE,
  LINE_HEADS,
  LINE_LABELS,
  LINE_TRAY,
  QUEUE_CUBES,
  QUEUE_GROUND,
  QUEUE_SCALE,
  QUEUE_SPOTS,
  QUEUE_VIEW,
} from "./layouts/voice"

const { phone: Phone, server: Server, "core-router": Router } = DEVICES
const ANCHORS = {
  ...Object.fromEntries(
    Object.entries(QUEUE_SPOTS).map(([id, { position, labelHeight }]) => [id, atHeight(position, labelHeight)]),
  ),
  ...LINE_LABELS,
}
const COLORS = {
  mine: new Color(readColor(TRAFFIC.mine.color)),
  others: new Color(readColor(TRAFFIC.others.color)),
  download: new Color(readColor(TRAFFIC.download.color)),
}
const DROPPED = new Color(PALETTE.threat)
/** Seconds that a dropped packet stays in sight. */
const FAREWELL = 0.6

type Line = keyof typeof LINE_HEADS

/** Place in line, from the head: to the left, and then up. */
const slotAt = (line: Line, slot: number): Vec3 => {
  const [x, , z] = LINE_HEADS[line]
  const [dx, , dz] = onScreen(-(slot % LINE.perRow) * LINE.apart, 0)
  return [x + dx, LINE.base + Math.floor(slot / LINE.perRow) * LINE.up, z + dz]
}

const mix = (from: Vec3, to: Vec3, t: number): Vec3 => between(from, to, t, from[1] * (1 - t) + to[1] * t)

type QueueStageProps = StageProps & {
  labels: readonly StageLabel[]
  packets: readonly QueuedPacket[]
  /** Whether voice and download wait in lines of their own. */
  split: boolean
  /** Read on every frame. */
  clock: VoiceClock
  playing: boolean
}

/** Calls and a download that reach the same router, wait in line and leave one by one. */
export default function QueueStage({ labels, packets, split, clock, playing, ...stage }: QueueStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const lineOf = ({ traffic }: QueuedPacket): Line => (split ? (traffic === "download" ? "data" : "voice") : "single")

  const draw = (place: PlaceCube) => {
    if (!playing) return
    const { now, rate } = clock
    const waiting: QueuedPacket[] = []
    for (const packet of packets) {
      const { traffic, arrives, starts, ends } = packet
      if (now < arrives - QUEUE_TRAVEL) continue
      const size = QUEUE_CUBES[traffic]
      if (now < arrives) {
        const from = QUEUE_SPOTS[traffic === "download" ? "download" : "ana"].position
        const tail = slotAt(lineOf(packet), LINE.perRow)
        place(mix(atHeight(from, QUEUE_CUBES.height), tail, 1 - (arrives - now) / QUEUE_TRAVEL), size, COLORS[traffic])
      } else if (starts === null || ends === null) {
        const elapsed = (now - arrives) / rate
        const { drop, scale } = fallen(elapsed, FAREWELL)
        const [x, y, z] = slotAt(lineOf(packet), LINE.perRow)
        if (elapsed < FAREWELL) place([x, y + LINE.up * 2 - drop, z], size * scale, DROPPED)
      } else if (now < starts) {
        waiting.push(packet)
      } else if (now < ends + QUEUE_TRAVEL) {
        const t = (now - starts) / (ends - starts + QUEUE_TRAVEL)
        place(
          between(QUEUE_SPOTS.exit.position, QUEUE_SPOTS.beto.position, t, QUEUE_CUBES.height),
          size,
          COLORS[traffic],
        )
      }
    }
    waiting.sort((a, b) => (a.starts ?? 0) - (b.starts ?? 0))
    const taken = { single: 0, voice: 0, data: 0 }
    for (const packet of waiting) {
      const line = lineOf(packet)
      place(slotAt(line, taken[line]++), QUEUE_CUBES[packet.traffic], COLORS[packet.traffic])
    }
  }

  const lines: Line[] = split ? ["voice", "data"] : ["single"]
  return (
    <FreeCameraStage view={QUEUE_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block
        size={[QUEUE_GROUND[0], 0.3, QUEUE_GROUND[1]]}
        position={[0, -0.15, 0]}
        rotation={FACING_CAMERA}
        color={PALETTE.plate}
      />
      {lines.map((line) => {
        const [x, , z] = LINE_HEADS[line]
        const [dx, , dz] = onScreen((-(LINE.perRow - 1) / 2) * LINE.apart, 0)
        return (
          <group key={line}>
            <Cable from={LINE_HEADS[line]} to={QUEUE_SPOTS.exit.position} />
            <Block
              size={[LINE_TRAY.length, LINE_TRAY.height, LINE_TRAY.depth]}
              position={[x + dx, LINE_TRAY.height / 2, z + dz]}
              rotation={FACING_CAMERA}
              color={PALETTE.dark}
            />
          </group>
        )
      })}
      <Cable from={QUEUE_SPOTS.exit.position} to={QUEUE_SPOTS.beto.position} />
      <group position={QUEUE_SPOTS.ana.position}>
        <Phone />
      </group>
      <group position={QUEUE_SPOTS.download.position} scale={QUEUE_SCALE}>
        <Server />
      </group>
      <group position={QUEUE_SPOTS.exit.position}>
        <Router />
      </group>
      <group position={QUEUE_SPOTS.beto.position}>
        <Phone />
      </group>
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
