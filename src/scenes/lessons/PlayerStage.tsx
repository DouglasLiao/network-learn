"use client"

import { useRef } from "react"
import { Color } from "three"

import { PART_TIME } from "@/constants/video"
import type { Player } from "@/engines/video/player"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { DELIVERY, PART_SIZE, PICTURE, PLAYER_VIEW, SHELF, SHELF_TRAY, SOURCE, TV } from "./layouts/video"

const { server: Server, tv: Television } = DEVICES
const ANCHORS = {
  server: atHeight(SOURCE, 5),
  tv: atHeight(TV.position, 5.2),
  shelf: onScreen(2.7, 3.2),
}
const LOADING = new Color(PALETTE.packet)
const STORED = new Color(readColor("chart-violet"))
const BRIGHT = new Color(PALETTE.screen)
const SHADE = new Color(PALETTE.homeRouter)

const slotAt = (slot: number, size: number): Vec3 => {
  const [x, y, z] = SHELF.start
  const [dx, , dz] = onScreen(slot * SHELF.gap, 0)
  return [x + dx, y - 0.4 + size / 2, z + dz]
}

type PlayerStageProps = StageProps & {
  labels: readonly StageLabel[]
  /** Read on every frame. */
  player: Player
}

/** Parts of a video that arrive one at a time and wait on a shelf. The better the quality, the larger the part. */
export default function PlayerStage({ labels, player, ...stage }: PlayerStageProps) {
  const elementsRef = useRef<AnchoredElements>({})

  const draw = (place: PlaceCube) => {
    const { request, position, parts, phase, progress } = player
    if (request) {
      const point = between(DELIVERY.from, DELIVERY.to, progress, DELIVERY.from[1])
      place(point, PART_SIZE[request.level], LOADING)
    }

    const current = Math.floor(position / PART_TIME)
    let slot = 0
    parts.forEach(({ level, state }, i) => {
      if (state !== "stored" || slot === SHELF.slots) return
      // The part on the screen shrinks as it is watched.
      const size = PART_SIZE[level] * (i === current ? 1 - (position / PART_TIME - i) : 1)
      place(slotAt(slot++, size), size, STORED)
    })

    // The picture: a few large dots or many small ones. It vanishes while there is nothing to show.
    const shown = parts[Math.min(current, parts.length - 1)]
    if (phase !== "playing" || shown.state === "ahead") return
    const columns = PICTURE.columns[shown.level]
    const cell = (PICTURE.width * TV.scale) / columns
    const rows = Math.floor((PICTURE.height * TV.scale) / cell)
    const [x, , z] = TV.position
    for (let i = 0; i < columns * rows; i++) {
      const [right, up] = [(i % columns) - (columns - 1) / 2, Math.floor(i / columns) - (rows - 1) / 2]
      const wave = Math.sin((right * cell + position * PICTURE.speed) * 1.3) * 0.9
      place(
        [x + right * cell, PICTURE.middle * TV.scale + up * cell, z + PICTURE.front * TV.scale],
        cell * 0.9,
        up * cell > wave ? SHADE : BRIGHT,
      )
    }
  }

  return (
    <FreeCameraStage view={PLAYER_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[17.6, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={SOURCE}>
        <Server />
      </group>
      <group position={TV.position} scale={TV.scale}>
        <Television />
      </group>
      <Block size={SHELF_TRAY.size} position={SHELF_TRAY.center} rotation={FACING_CAMERA} color={PALETTE.dark} />
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
