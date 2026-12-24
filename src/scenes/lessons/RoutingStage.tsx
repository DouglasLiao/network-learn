"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import { HOST, LOST_VISIBLE_FOR, ROUTERS, SERVER, type RouterId } from "@/constants/routing"
import type { Link } from "@/engines/routing/dijkstra"
import type { RoutedNetwork } from "@/engines/routing/network"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { fallen } from "@/scenes/shared/falling"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between, FACING_CAMERA } from "@/scenes/shared/isometric"
import MovingLabels, { type PlaceLabel } from "@/scenes/shared/MovingLabels"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, PACKET, PACKET_LABEL_HEIGHT, positionOf, POSITIONS, VIEW } from "./layouts/routing"

const Router = DEVICES["core-router"]
const Laptop = DEVICES.laptop
const Server = DEVICES.server

const DATA = new Color(PALETTE.packet)
const ICMP = new Color(PALETTE.ack)
const LOST = new Color(PALETTE.threat)

function drawPackets(network: RoutedNetwork, place: PlaceCube) {
  for (const { kind, from, to, progress, lostFor } of network.traffic.packets) {
    const { drop, scale } = fallen(lostFor, LOST_VISIBLE_FOR)
    place(
      between(positionOf(from, network), positionOf(to, network), progress, PACKET.height - drop),
      PACKET.size * scale,
      lostFor !== null ? LOST : kind === "icmp" ? ICMP : DATA,
    )
  }
}

function labelPackets(network: RoutedNetwork, place: PlaceLabel) {
  for (const { kind, from, to, progress, ttl } of network.traffic.packets) {
    place(
      between(positionOf(from, network), positionOf(to, network), progress, PACKET_LABEL_HEIGHT),
      kind === "icmp" ? "ICMP" : `TTL ${ttl}`,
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
  network: RoutedNetwork
  links: readonly Link<RouterId>[]
  source: RouterId
  destination: RouterId
  route: readonly RouterId[]
  /** One per router, with the distance that the algorithm gives it. */
  labels: readonly StageLabel[]
  selectedId: string
  onSelect: (id: string) => void
}

/** The network being routed. Links are chosen by clicking on their cost. */
export default function RoutingStage({
  network,
  links,
  source,
  destination,
  route,
  labels,
  selectedId,
  onSelect,
  ...stage
}: RoutingStageProps) {
  const t = useTranslations("routing.lab")
  const elementsRef = useRef<AnchoredElements>({})
  const packetLabelsRef = useRef<HTMLDivElement>(null)
  const [host, server] = [HOST, SERVER].map((id) => positionOf(id, { source, destination }))
  const isOnRoute = ({ a, b }: Link<RouterId>) =>
    route.some((id, i) => (id === a && route[i + 1] === b) || (id === b && route[i + 1] === a))

  const overlay = (
    <StageLabels elementsRef={elementsRef} labels={labels}>
      <div ref={packetLabelsRef} aria-hidden="true" />
      {links.map(({ id, a, b, cost, up }) => (
        <button
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element
          }}
          type="button"
          aria-pressed={id === selectedId}
          aria-label={t(up ? "linkUp" : "linkDown", { link: `${a}–${b}`, cost })}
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

      <Cable from={host} to={POSITIONS[source]} glowing />
      <Cable from={POSITIONS[destination]} to={server} glowing />
      {links.map((link) => (
        <LinkCable key={link.id} link={link} onRoute={isOnRoute(link)} />
      ))}

      {ROUTERS.map((id) => (
        <group key={id} position={POSITIONS[id]}>
          <Router />
        </group>
      ))}
      <group position={host}>
        <Laptop />
      </group>
      <group position={server}>
        <Server />
      </group>
      <Cubes draw={(place) => drawPackets(network, place)} />
      <MovingLabels containerRef={packetLabelsRef} draw={(place) => labelPackets(network, place)} />
    </FreeCameraStage>
  )
}
