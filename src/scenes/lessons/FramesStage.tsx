"use client"

import { useRef } from "react"
import { Color } from "three"

import { FRAME_COUNT, FRAME_KINDS } from "@/constants/video"
import type { Frame } from "@/engines/video/frames"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { FRAME_HEIGHTS, FRAME_PICTURE, FRAME_ROWS, FRAMES_TV, FRAMES_VIEW, PICTURE } from "./layouts/video"

const { tv: Television } = DEVICES
const KIND_COLORS = {
  I: readColor(FRAME_KINDS.I.color),
  P: readColor(FRAME_KINDS.P.color),
  B: readColor(FRAME_KINDS.B.color),
}
const SKY = new Color(PALETTE.homeRouter)
const SUN = new Color(PALETTE.packet)
const HILL = new Color(PALETTE.led)
const NOISE = [new Color(PALETTE.threat), new Color(PALETTE.dark)]

const { perRow, start, gap, downs, width, depth, lift } = FRAME_ROWS
const placeOf = (index: number, forward = 0) =>
  onScreen(start + (index % perRow) * gap, downs[Math.floor(index / perRow)] + forward)
/** Close to the end of the row, away from the legend. */
const rowLabel = (row: number) => onScreen(start + 9.3 * gap, downs[row] + 0.8)
const ANCHORS = { tv: atHeight(FRAMES_TV.position, 5.6), first: rowLabel(0), second: rowLabel(1) }

/** Color of a cell of the picture. A spoiled one keeps only pieces of it. */
function cellColor(index: number, column: number, row: number, spoiled: boolean) {
  if (spoiled && (column * 7 + row * 13 + Math.floor(column / 3) * index) % 3 !== 0) return NOISE[(column + row * 2 + index) % 2]
  const sunAt = 1 + (index / (FRAME_COUNT - 1)) * (FRAME_PICTURE.columns - 3)
  if (row < 2 + 1.3 * Math.sin(column * 0.6)) return HILL
  return Math.hypot(column - sunAt, row - 6.5) < FRAME_PICTURE.sun ? SUN : SKY
}

type FramesStageProps = StageProps & {
  labels: readonly StageLabel[]
  clip: readonly Frame[]
  /** Frames already open, or null when all of them are. */
  decoded: readonly number[] | null
  damaged: ReadonlySet<number>
  selected: number | null
  /** Frame on the television. */
  shown: number | null
}

/** Frames of a film in the order of the screen, tied to the ones they are built upon, and the picture that comes out. */
export default function FramesStage({ labels, clip, decoded, damaged, selected, shown, ...stage }: FramesStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const needs = selected === null ? [] : clip[selected].needs

  const draw = (place: PlaceCube) => {
    if (shown === null) return
    const { columns, rows } = FRAME_PICTURE
    const cell = (PICTURE.width * FRAMES_TV.scale) / columns
    const [x, , z] = FRAMES_TV.position
    for (let i = 0; i < columns * rows; i++) {
      const [column, row] = [i % columns, Math.floor(i / columns)]
      const point: Vec3 = [
        x + (column - (columns - 1) / 2) * cell,
        PICTURE.middle * FRAMES_TV.scale + (row - (rows - 1) / 2) * cell,
        z + PICTURE.front * FRAMES_TV.scale,
      ]
      place(point, cell, cellColor(shown, column, row, damaged.has(shown)))
    }
  }

  return (
    <FreeCameraStage view={FRAMES_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[18.6, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={FRAMES_TV.position} scale={FRAMES_TV.scale}>
        <Television />
      </group>
      {clip.map(({ index, kind }) => {
        const height = FRAME_HEIGHTS[kind]
        const open = decoded === null || decoded.includes(index)
        return (
          <Block
            key={index}
            size={[width, height, depth]}
            position={atHeight(placeOf(index), height / 2 + (index === selected ? lift : 0))}
            rotation={FACING_CAMERA}
            color={damaged.has(index) ? PALETTE.threat : open ? KIND_COLORS[kind] : PALETTE.dark}
          />
        )
      })}
      {selected !== null &&
        needs.map((need) => (
          <Cable key={need} from={placeOf(selected, 0.3)} to={placeOf(need, 0.3)} color={PALETTE.packet} thickness={0.16} glowing />
        ))}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
