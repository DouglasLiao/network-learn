"use client"

import { useRef } from "react"
import { Color } from "three"

import { COPY_SERVERS, FILMS, type CopyServerId } from "@/constants/video"
import { stepAt, type Copies, type CopyClock, type Delivery, type Spot } from "@/engines/video/copies"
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
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import {
  CDN_DNS,
  COPIES_VIEW,
  COPY_PLACES,
  COPY_SCALE,
  COPY_SHELF,
  COPY_TRIP,
  COPY_VIEWER,
  RESOLVER_PLACES,
} from "./layouts/video"

const { server: Server, switch: NameServer, tv: Television } = DEVICES
const QUESTION = new Color(PALETTE.packet)
const COLORS = Object.fromEntries(FILMS.map(({ id, color }) => [id, new Color(readColor(color))]))

const slotAt = (server: CopyServerId, slot: number): Vec3 => {
  const [x, , z] = COPY_PLACES[server]
  const [dx, , dz] = onScreen((slot - 0.5) * COPY_SHELF.gap, COPY_SHELF.down)
  return [x + dx, COPY_SHELF.size / 2, z + dz]
}

type CopiesStageProps = StageProps & {
  labels: readonly StageLabel[]
  resolverAt: CopyServerId
  copies: Copies
  delivery: Delivery | null
  /** Read on every frame. */
  clock: CopyClock
  running: boolean
}

/** The origin, three servers with their copies, and who tells the viewer which one to use. */
export default function CopiesStage({ labels, resolverAt, copies, delivery, clock, running, ...stage }: CopiesStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const resolver = RESOLVER_PLACES[resolverAt]
  const spots: Record<Spot, Vec3> = { ...COPY_PLACES, viewer: COPY_VIEWER.position, resolver, dns: CDN_DNS }
  const anchors = {
    viewer: atHeight(COPY_VIEWER.position, -1),
    resolver: atHeight(resolver, -0.9),
    dns: atHeight(CDN_DNS, -0.9),
    ...Object.fromEntries(Object.entries(COPY_PLACES).map(([id, position]) => [id, atHeight(position, 3)])),
    ...Object.fromEntries(COPY_SERVERS.map(({ id }) => [`${id}-health`, atHeight(COPY_PLACES[id], 1.2)])),
  }

  const draw = (place: PlaceCube) => {
    for (const { id } of COPY_SERVERS) {
      copies.stored[id].forEach((film, slot) => place(slotAt(id, slot), COPY_SHELF.size, COLORS[film]))
    }
    const current = running && delivery ? stepAt(delivery, clock.now) : null
    if (!current || !delivery) return
    const { kind, from, to } = current.step
    const point = between(spots[from], spots[to], current.progress, COPY_TRIP.height)
    if (kind === "film") place(point, COPY_TRIP.film, COLORS[delivery.film])
    else place(point, COPY_TRIP.message, QUESTION)
  }

  return (
    <FreeCameraStage view={COPIES_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={[18.8, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {Object.entries(COPY_PLACES).map(([id, position]) => (
        <group key={id} position={position} scale={COPY_SCALE.server}>
          <Server />
        </group>
      ))}
      {[resolver, CDN_DNS].map((position, i) => (
        <group key={i} position={position} rotation={FACING_CAMERA} scale={COPY_SCALE.names}>
          <NameServer />
        </group>
      ))}
      <group position={COPY_VIEWER.position} scale={COPY_VIEWER.scale}>
        <Television />
      </group>
      <Cable from={COPY_VIEWER.position} to={resolver} />
      <Cable from={resolver} to={CDN_DNS} />
      {delivery && <Cable from={COPY_VIEWER.position} to={COPY_PLACES[delivery.server]} color={PALETTE.packet} />}
      {delivery && !delivery.hit && (
        <Cable from={COPY_PLACES[delivery.server]} to={COPY_PLACES.origin} color={PALETTE.packet} />
      )}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
