"use client"

import { useRef } from "react"
import { Color } from "three"

import { HOST, LOST_VISIBLE_FOR, ROUTERS, SERVER, type RouterId } from "@/constants/routing"
import type { Link, Step } from "@/engines/routing/dijkstra"
import type { TrafficSimulation } from "@/engines/routing/traffic"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { fallen } from "@/scenes/shared/falling"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, PACKET, positionOf, POSITIONS, VIEW } from "./layouts/routing"

const Router = DEVICES["core-router"]
const Laptop = DEVICES.laptop
const Server = DEVICES.server

const ALIVE = new Color(PALETTE.packet)
const LOST = new Color(PALETTE.threat)

function drawPackets({ packets }: TrafficSimulation, place: PlaceCube) {
  for (const { from, to, progress, lostFor } of packets) {
    const { drop, scale } = fallen(lostFor, LOST_VISIBLE_FOR)
    place(
      between(positionOf(from), positionOf(to), progress, PACKET.height - drop),
      PACKET.size * scale,
      lostFor === null ? ALIVE : LOST,
    )
  }
}

function LinkCable({ link: { a, b, up }, onRoute }: { link: Link<RouterId>, onRoute: boolean }) {
  const [from, to] = [POSITIONS[a], POSITIONS[b]]
  if (up) {
    return (
      <Cable
        from={from}
        to={to}
        color={onRoute ? PALETTE.packet : PALETTE.cable}
        thickness={onRoute ? 0.3 : 0.14}
        glowing
      />
    )
  }
  return (
    <>
      <Cable from={from} to={between(from, to, 0.36)} color={PALETTE.threat} glowing />
      <Cable from={between(from, to, 0.64)} to={to} color={PALETTE.threat} glowing />
    </>
  )
}

type RoutingStageProps = StageProps & {
  traffic: TrafficSimulation
  links: readonly Link<RouterId>[]
  route: readonly RouterId[]
  step: Step<RouterId>
  selectedId: string
  onSelect: (id: string) => void
}

/** The network being routed. Links are chosen by clicking on their cost. */
export default function RoutingStage({
  traffic,
  links,
  route,
  step,
  selectedId,
  onSelect,
  ...stage
}: RoutingStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const isOnRoute = ({ a, b }: Link<RouterId>) =>
    route.some((id, i) => (id === a && route[i + 1] === b) || (id === b && route[i + 1] === a))

  const labels = ROUTERS.map((id) => ({
    id,
    text: `${id}: ${step.distance[id] === Infinity ? "∞" : step.distance[id]}`,
    settled: step.settled.includes(id),
  }))

  const overlay = (
    <StageLabels elementsRef={elementsRef} labels={labels}>
      {links.map(({ id, a, b, cost, up }) => (
        <button
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element
          }}
          type="button"
          aria-pressed={id === selectedId}
          aria-label={`Enlace ${a}–${b}, ${up ? `custo ${cost}` : "fora do ar"}`}
          onClick={() => onSelect(id)}
          className="link-cost"
          data-up={up}
        >
          {up ? cost : "×"}
        </button>
      ))}
    </StageLabels>
  )

  return (
    <FreeCameraStage view={VIEW} overlay={overlay} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      <Block size={[21, 0.3, 24]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />

      <Cable from={POSITIONS[HOST]} to={POSITIONS.A} glowing />
      <Cable from={POSITIONS.G} to={POSITIONS[SERVER]} glowing />
      {links.map((link) => (
        <LinkCable key={link.id} link={link} onRoute={isOnRoute(link)} />
      ))}

      {ROUTERS.map((id) => (
        <group key={id} position={POSITIONS[id]}>
          <Router />
        </group>
      ))}
      <group position={POSITIONS[HOST]}>
        <Laptop />
      </group>
      <group position={POSITIONS[SERVER]}>
        <Server />
      </group>
      <Cubes draw={(place) => drawPackets(traffic, place)} />
    </FreeCameraStage>
  )
}
