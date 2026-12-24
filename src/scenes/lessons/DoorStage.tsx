"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import { DOOR_COLORS, type WebKind } from "@/constants/vpn"
import type { DoorState } from "@/engines/vpn/door"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import Tube from "@/scenes/shared/Tube"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { DOOR_CARGO, DOOR_GROUND, DOOR_SPOTS, DOOR_STOPS, DOOR_VIEW } from "./layouts/vpn"

const { firewall: Gateway, server: Server, phone: Phone } = DEVICES
const ANCHORS = Object.fromEntries(
  Object.entries(DOOR_SPOTS).map(([id, { position, labelHeight }]) => [id, atHeight(position, labelHeight)]),
)
const { packet, wrapping, tunnelWidth } = DOOR_CARGO

/** Where the packet should be, how big, and how much of it is still wrapped. */
function targetOf({ opened, ending }: DoorState): { at: Vec3, size: number, wrapped: number } {
  const here = opened ? DOOR_STOPS.open : DOOR_STOPS.waiting
  const wrapped = opened ? 0 : 1
  if (ending === "delivered" || ending === "intruder") return { at: DOOR_STOPS.delivered, size: 0, wrapped }
  return ending ? { at: atHeight(here, DOOR_STOPS.refused), size: 0, wrapped } : { at: here, size: 1, wrapped }
}

/** Slides to its place. A new packet gets a new one, which starts inside the tunnel. */
function Cargo({ door, web, instant, speed }: { door: DoorState, web: WebKind, instant: boolean, speed: number }) {
  const cargoRef = useRef<Group>(null)
  const wrappingRef = useRef<Group>(null)
  const refused = door.ending !== null && door.ending !== "delivered" && door.ending !== "intruder"
  const { at, size, wrapped } = targetOf(door)

  useFrame((_, elapsed) => {
    const cargo = cargoRef.current
    const cover = wrappingRef.current
    if (!cargo || !cover) return
    const approach = (from: number, to: number, ease: number) => (instant ? to : MathUtils.damp(from, to, ease, elapsed * speed))
    cargo.position.set(
      approach(cargo.position.x, at[0], 4),
      approach(cargo.position.y, at[1], 4),
      approach(cargo.position.z, at[2], 4),
    )
    // It only shrinks at the end of the way.
    const left = Math.hypot(cargo.position.x - at[0], cargo.position.y - at[1], cargo.position.z - at[2])
    cargo.scale.setScalar(approach(cargo.scale.x, left > 1.2 ? 1 : size, 8))
    cargo.visible = cargo.scale.x > 0.02
    cover.scale.setScalar(approach(cover.scale.x, wrapped, 6))
    cover.visible = cover.scale.x > 0.02
  })

  return (
    <group ref={cargoRef} position={DOOR_STOPS.start} rotation={FACING_CAMERA}>
      <Block size={[packet, packet, packet]} color={readColor(DOOR_COLORS[refused ? "refused" : web])} />
      <group ref={wrappingRef}>
        <Block
          size={[wrapping, wrapping, wrapping]}
          color={readColor(DOOR_COLORS[refused ? "refused" : "wrapped"])}
        />
      </group>
    </group>
  )
}

type DoorStageProps = StageProps & {
  labels: readonly StageLabel[]
  door: DoorState
  /** What closes the request inside the packet on stage. */
  web: WebKind
  reducedMotion: boolean
}

/** The end of the tunnel: packets lose their wrapping at the gateway and cross the internal network without it. */
export default function DoorStage({ labels, door, web, reducedMotion, ...stage }: DoorStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const { gateway, colleague, internal } = DOOR_SPOTS

  return (
    <FreeCameraStage view={DOOR_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={DOOR_GROUND} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <Cable from={DOOR_STOPS.start} to={internal.position} />
      <Cable from={atHeight(DOOR_STOPS.open, 0)} to={colleague.position} />
      <group position={gateway.position}>
        <Gateway />
      </group>
      <group position={internal.position} scale={0.75}>
        <Server />
      </group>
      <group position={colleague.position} rotation={FACING_CAMERA} scale={0.9}>
        <Phone />
      </group>
      <Tube from={DOOR_STOPS.start} to={DOOR_STOPS.waiting} color={readColor(DOOR_COLORS.wrapped)} width={tunnelWidth} />
      <Cargo key={door.count} door={door} web={web} instant={reducedMotion} speed={stage.speed} />
    </FreeCameraStage>
  )
}
