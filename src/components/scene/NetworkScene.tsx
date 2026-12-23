"use client";

import { useRef, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";

import AnchorProjector, { type AnchoredElements } from "./AnchorProjector";
import BlockedTraffic from "./effects/BlockedTraffic";
import Signal from "./effects/Signal";
import TcpStream from "./effects/TcpStream";
import Director from "./Director";
import type { Journey } from "./journey";
import Lights from "./Lights";
import NetworkMap from "./NetworkMap";
import NodeLabels, { LABEL_ANCHORS } from "./NodeLabels";
import Packet from "./Packet";
import { PALETTE } from "./palette";
import { shotAt } from "./shots";


type NetworkSceneProps = {
  journeyRef: RefObject<Journey>;
  activeIndex: number;
  reducedMotion: boolean;
};

export default function NetworkScene({ journeyRef, activeIndex, reducedMotion }: NetworkSceneProps) {
  const { focus, effect } = shotAt(activeIndex);
  const labelsRef = useRef<AnchoredElements>({});

  return (
    <>
      <Canvas orthographic flat shadows="percentage" dpr={[1, 2]} camera={{ near: 0.1, far: 200 }}>
        <color attach="background" args={[PALETTE.background]} />
        <Lights />

        <Director journeyRef={journeyRef} />
        <AnchorProjector anchors={LABEL_ANCHORS} elementsRef={labelsRef} />
        <NetworkMap />
        <Packet journeyRef={journeyRef} />

        {effect === "tcp-stream" && <TcpStream still={reducedMotion} />}
        {effect === "signal" && <Signal still={reducedMotion} />}
        {effect === "blocked-traffic" && <BlockedTraffic still={reducedMotion} />}
      </Canvas>
      <NodeLabels elementsRef={labelsRef} focus={focus} />
    </>
  );
}
