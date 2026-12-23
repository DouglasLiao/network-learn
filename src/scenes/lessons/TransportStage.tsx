"use client"

import { Color, MathUtils } from "three"

import type { TcpSimulation } from "@/engines/transport/simulation"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { PALETTE } from "@/scenes/shared/palette"
import type { StageProps } from "@/scenes/shared/types"

import { FALL, HOST_X, LANE, PACKET, SERVER_X, VIEW } from "./layouts/transport"

const Laptop = DEVICES.laptop
const Server = DEVICES.server

const COLORS = {
  data: new Color(PALETTE.segment),
  retransmission: new Color(PALETTE.packet),
  ack: new Color(PALETTE.ack),
  lost: new Color(PALETTE.threat),
}

function drawPackets({ now, packets }: TcpSimulation, place: PlaceCube) {
  for (const { kind, sentAt, arrivesAt, lostAt, retransmission } of packets) {
    if (now < sentAt) continue
    const lost = lostAt !== null && now >= lostAt
    const travelled = ((lost ? Math.max(lostAt, sentAt) : now) - sentAt) / (arrivesAt - sentAt)
    const fallen = lost ? (now - lostAt) * FALL.speed : 0
    const data = kind === "data"

    place(
      [
        data ? MathUtils.lerp(LANE.start, LANE.end, travelled) : MathUtils.lerp(LANE.end, LANE.start, travelled),
        PACKET.height - fallen,
        data ? LANE.data : LANE.ack,
      ],
      (data ? PACKET.dataSize : PACKET.ackSize) * (1 - fallen / FALL.depth),
      lost ? COLORS.lost : !data ? COLORS.ack : retransmission ? COLORS.retransmission : COLORS.data,
    )
  }
}

/** Segments and ACKs of the running simulation, crossing between the two hosts. */
export default function TransportStage({ simulation, ...stage }: StageProps & { simulation: TcpSimulation }) {
  return (
    <FreeCameraStage view={VIEW} {...stage}>
      <Block size={[21, 0.3, 5.4]} position={[0, -0.15, 0]} color={PALETTE.plate} />
      {[LANE.data, LANE.ack].map((z) => (
        <Block key={z} size={[14.6, 0.1, 0.16]} position={[0, 0.05, z]} color={PALETTE.cable} outlined={false} />
      ))}
      <group position={[HOST_X, 0, 0]}>
        <Laptop />
      </group>
      <group position={[SERVER_X, 0, 0]}>
        <Server />
      </group>
      <Cubes draw={(place) => drawPackets(simulation, place)} />
    </FreeCameraStage>
  )
}
