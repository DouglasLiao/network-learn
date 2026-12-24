"use client"

import { useRef, type ReactNode } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group } from "three"

import { MAIL_COLORS } from "@/constants/email"
import type { ColorToken } from "@/constants/colors"
import type { PostStep } from "@/engines/email/step"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import { DEVICES } from "@/scenes/shared/devices"
import Envelope from "@/scenes/shared/Envelope"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { LETTER, PACKET, PILE, TRAY, type PostLayout } from "./layouts/post"

type Playback = { progress: number }

/** Point at a fraction of a way with several stretches, each one taking the same time. */
function along(way: readonly Vec3[], t: number, height: number): Vec3 {
  const place = t * (way.length - 1)
  const i = Math.min(Math.floor(place), way.length - 2)
  return between(way[i], way[i + 1], place - i, height)
}

/** Letter over the roofs, or packet along the cables. What is thrown away falls at the end of its way. */
function Traveller<Place extends string>({ step, layout, playback }: { step: PostStep<Place>, layout: PostLayout<Place>, playback: Playback }) {
  const ref = useRef<Group>(null)
  const { from, to, via = [], lostAt, packet, tone } = step
  const stops = [from, ...via, to]
  const way = stops.slice(0, lostAt ? stops.indexOf(lostAt) + 1 : undefined).map((place) => layout.spots[place].position)
  const { height, hop, size } = packet ? PACKET : LETTER
  const color = readColor(MAIL_COLORS[tone])

  useFrame(() => {
    const t = playback.progress
    const travelled = lostAt ? Math.min(1, t / PACKET.fallsAt) : t
    const [x, y, z] = along(way, travelled, height)
    const fallen = lostAt ? Math.max(0, t - PACKET.fallsAt) * PACKET.fall : 0
    ref.current?.position.set(x, y + Math.sin(travelled * Math.PI) * hop - fallen, z)
  })

  return (
    <group ref={ref} rotation={FACING_CAMERA} position={atHeight(way[0], height)} scale={size}>
      {packet ? <Block size={[1, 1, 1]} color={color} outlined={false} glowing /> : <Envelope color={color} />}
    </group>
  )
}

/** Letters lying in front of a place, from the bottom up. Those without a color are plain. */
export type LetterPile<Place extends string> = { at: Place, letters: readonly (ColorToken | undefined)[] }

function Pile({ position: [x, , z], letters }: { position: Vec3, letters: LetterPile<string>["letters"] }) {
  const [dx, , dz] = PILE.offset
  return letters.slice(0, PILE.most).map((color, i) => (
    <group key={i} position={[x + dx, PILE.base + i * PILE.gap, z + dz]} rotation={FACING_CAMERA} scale={PILE.size}>
      <group rotation={[-Math.PI / 2, 0, (i % 3) * 0.12]}>
        <Envelope color={color && readColor(color)} />
      </group>
    </group>
  ))
}

export type PostStageProps<Place extends string> = StageProps & {
  labels: readonly StageLabel[]
  piles: readonly LetterPile<Place>[]
  current: PostStep<Place> | undefined
  /** Fraction of the way travelled, read on every frame. */
  playback: Playback
}

type LaidOutProps<Place extends string> = PostStageProps<Place> & {
  layout: PostLayout<Place>
  /** Places that are down, painted dark. */
  off?: readonly Place[]
  /** What only one of the lessons has. */
  children?: ReactNode
}

/** Post offices, routers and people joined by roads, with a letter on its way. Shared by the lessons about e-mail. */
export default function PostStage<Place extends string>({
  layout,
  labels,
  piles,
  current,
  playback,
  off = [],
  children,
  ...stage
}: LaidOutProps<Place>) {
  const elementsRef = useRef<AnchoredElements>({})
  const { spots, roads, view, plate, anchors } = layout

  return (
    <FreeCameraStage view={view} overlay={<StageLabels elementsRef={elementsRef} labels={labels} current={current} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={plate} position={[0, -plate[1] / 2, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {roads.map(([from, to]) => (
        <Cable key={`${from}-${to}`} from={spots[from].position} to={spots[to].position} />
      ))}
      {(Object.keys(spots) as Place[]).map((id) => {
        const { kind, position, scale } = spots[id]
        if (kind === "tray") return <Block key={id} size={TRAY} position={atHeight(position, TRAY[1] / 2)} rotation={FACING_CAMERA} color={PALETTE.dark} />
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device color={off.includes(id) ? PALETTE.dark : undefined} />
          </group>
        )
      })}
      {piles.map(({ at, letters }) => (
        <Pile key={at} position={spots[at].position} letters={letters} />
      ))}
      {children}
      {current && <Traveller step={current} layout={layout} playback={playback} />}
    </FreeCameraStage>
  )
}
