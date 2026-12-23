"use client"

import { useRef, type RefObject } from "react"

import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import SceneCanvas from "@/scenes/shared/SceneCanvas"
import StageLabels from "@/scenes/shared/StageLabels"

import Director from "./Director"
import BlockedTraffic from "./effects/BlockedTraffic"
import Signal from "./effects/Signal"
import TcpStream from "./effects/TcpStream"
import type { Journey } from "./journey"
import NetworkMap from "./NetworkMap"
import Packet from "./Packet"
import { shotAt } from "./timeline"
import { LABEL_ANCHORS, NODE_IDS, NODES } from "./topology"

type NetworkSceneProps = {
  journeyRef: RefObject<Journey>
  activeIndex: number
  reducedMotion: boolean
}

export default function NetworkScene({ journeyRef, activeIndex, reducedMotion }: NetworkSceneProps) {
  const { focus, effect } = shotAt(activeIndex)
  const labelsRef = useRef<AnchoredElements>({})
  const labels = NODE_IDS.map((id) => ({ id, text: NODES[id].label, visible: focus.includes(id) }))

  return (
    <>
      <SceneCanvas>
        <Director journeyRef={journeyRef} />
        <AnchorProjector anchors={LABEL_ANCHORS} elementsRef={labelsRef} />
        <NetworkMap />
        <Packet journeyRef={journeyRef} />

        {effect === "tcp-stream" && <TcpStream still={reducedMotion} />}
        {effect === "signal" && <Signal still={reducedMotion} />}
        {effect === "blocked-traffic" && <BlockedTraffic still={reducedMotion} />}
      </SceneCanvas>
      <StageLabels elementsRef={labelsRef} labels={labels} bold={false} />
    </>
  )
}
