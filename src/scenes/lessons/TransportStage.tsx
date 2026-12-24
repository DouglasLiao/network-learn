"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color, MathUtils } from "three"

import type { ControlPacket, TcpConnection } from "@/engines/transport/connection"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, FALL, HOST_X, LANE, PACKET, SERVER_X, VIEW } from "./layouts/transport"

const Laptop = DEVICES.laptop
const Server = DEVICES.server

const COLORS = {
  data: new Color(PALETTE.segment),
  retransmission: new Color(PALETTE.packet),
  ack: new Color(PALETTE.ack),
  lost: new Color(PALETTE.threat),
  control: new Color(PALETTE.outline),
}

const position = (fromClient: boolean, travelled: number) =>
  fromClient ? MathUtils.lerp(LANE.start, LANE.end, travelled) : MathUtils.lerp(LANE.end, LANE.start, travelled)

function drawPackets({ state, now: time, control, transfer }: TcpConnection, place: PlaceCube) {
  if (control) {
    const { from, sentAt, arrivesAt } = control
    const fromClient = from === "client"
    const travelled = (time - sentAt) / (arrivesAt - sentAt)
    place([position(fromClient, travelled), PACKET.height, fromClient ? LANE.data : LANE.ack], PACKET.dataSize, COLORS.control)
  }
  if (state !== "open") return

  const { now, packets } = transfer
  for (const { kind, sentAt, arrivesAt, lostAt, retransmission } of packets) {
    if (now < sentAt) continue
    const lost = lostAt !== null && now >= lostAt
    const travelled = ((lost ? Math.max(lostAt, sentAt) : now) - sentAt) / (arrivesAt - sentAt)
    const fallen = lost ? (now - lostAt) * FALL.speed : 0
    const data = kind === "data"

    place(
      [
        position(data, travelled),
        PACKET.height - fallen,
        data ? LANE.data : LANE.ack,
      ],
      (data ? PACKET.dataSize : PACKET.ackSize) * (1 - fallen / FALL.depth),
      lost ? COLORS.lost : !data ? COLORS.ack : retransmission ? COLORS.retransmission : COLORS.data,
    )
  }
}

type TransportStageProps = StageProps & {
  connection: TcpConnection
  /** Message of the opening or closing that is crossing, if any. */
  control: ControlPacket | null
}

/** What crosses between the two hosts, from the first SYN to the last ACK. */
export default function TransportStage({ connection, control, ...stage }: TransportStageProps) {
  const t = useTranslations("transport.lab.nodes")
  const elementsRef = useRef<AnchoredElements>({})
  const labels = [
    { id: "client", text: t("client") },
    { id: "server", text: t("server") },
    { id: "control", text: control?.flags ?? "", visible: control !== null },
  ]

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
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
      <Cubes draw={(place) => drawPackets(connection, place)} />
    </FreeCameraStage>
  )
}
