"use client";

import { useRef, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";

import BlockedTraffic from "./effects/BlockedTraffic";
import Signal from "./effects/Signal";
import TcpStream from "./effects/TcpStream";
import Director from "./Director";
import type { Journey } from "./journey";
import NetworkMap from "./NetworkMap";
import NodeLabels, { LabelProjector, type LabelElements } from "./NodeLabels";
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
  const labelsRef = useRef<LabelElements>({});

  return (
    <>
      <Canvas orthographic flat shadows="percentage" dpr={[1, 2]} camera={{ near: 0.1, far: 200 }}>
        <color attach="background" args={[PALETTE.background]} />
        <hemisphereLight args={["#ffffff", "#5b7488", 1.7]} />
        <directionalLight
          position={[-6, 24, 14]}
          intensity={2.1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-26}
          shadow-camera-right={26}
          shadow-camera-top={26}
          shadow-camera-bottom={-26}
          shadow-camera-far={80}
          shadow-normalBias={0.04}
        />

        <Director journeyRef={journeyRef} />
        <LabelProjector labelsRef={labelsRef} />
        <NetworkMap />
        <Packet journeyRef={journeyRef} />

        {effect === "tcp-stream" && <TcpStream still={reducedMotion} />}
        {effect === "signal" && <Signal still={reducedMotion} />}
        {effect === "blocked-traffic" && <BlockedTraffic still={reducedMotion} />}
      </Canvas>
      <NodeLabels labelsRef={labelsRef} focus={focus} />
    </>
  );
}
