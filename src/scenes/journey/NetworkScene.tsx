"use client"

import { useRef } from "react"

import type { Stop } from "@/content/lessons"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import SceneCanvas from "@/scenes/shared/SceneCanvas"
import StageLabels from "@/scenes/shared/StageLabels"

import Director from "./Director"
import BlockedTraffic from "./effects/BlockedTraffic"
import Signal from "./effects/Signal"
import TcpStream from "./effects/TcpStream"
import NetworkMap from "./NetworkMap"
import Packet from "./Packet"
import { shotAt } from "./timeline"
import { LABEL_ANCHORS, NODE_IDS, NODES } from "./topology"

/** The map, staged for the current stop of a journey. */
export default function NetworkScene({ stop }: { stop: Stop }) {
  const { focus, effect } = shotAt(stop.id)
  const labelsRef = useRef<AnchoredElements>({})
  const labels = NODE_IDS.map((id) => ({ id, text: NODES[id].label, visible: focus.includes(id) }))

  return (
    <>
      <SceneCanvas>
        <Director stop={stop.id} />
        <AnchorProjector anchors={LABEL_ANCHORS} elementsRef={labelsRef} />
        <NetworkMap />
        <Packet stop={stop} />

        {effect === "tcp-stream" && <TcpStream />}
        {effect === "signal" && <Signal />}
        {effect === "blocked-traffic" && <BlockedTraffic />}
      </SceneCanvas>
      <StageLabels elementsRef={labelsRef} labels={labels} bold={false} />
    </>
  )
}
