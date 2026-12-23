"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, MathUtils, Object3D, type InstancedMesh } from "three";

import FreeCameraStage from "@/components/lesson/FreeCameraStage";
import type { StageProps } from "@/components/lesson/LessonStage";
import Block from "@/components/scene/Block";
import { DEVICES } from "@/components/scene/devices";
import { PALETTE } from "@/components/scene/palette";
import type { TcpSimulation } from "@/lib/tcp/simulation";

const Laptop = DEVICES.laptop;
const Server = DEVICES.server;

const HOST_X = -8.5;
const SERVER_X = 8.5;
const LANE_START = -6.6;
const LANE_END = 7;
const DATA_LANE = 0.75;
const ACK_LANE = -0.75;
const MAX_PACKETS = 256;
const VIEW = { width: 18.5, height: 12.5 };

const COLORS = {
  data: new Color("#ff8462"),
  retransmission: new Color(PALETTE.packet),
  ack: new Color("#45c4b5"),
  lost: new Color(PALETTE.threat),
};

const dummy = new Object3D();

function Packets({ simulation }: { simulation: TcpSimulation }) {
  const meshRef = useRef<InstancedMesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const { now, packets } = simulation;
    let count = 0;

    for (const { kind, sentAt, arrivesAt, lostAt, retransmission } of packets) {
      if (now < sentAt || count === MAX_PACKETS) continue;
      const lost = lostAt !== null && now >= lostAt;
      const travelled = ((lost ? Math.max(lostAt, sentAt) : now) - sentAt) / (arrivesAt - sentAt);
      const falling = lost ? (now - lostAt) * 6 : 0;
      const data = kind === "data";

      dummy.position.set(
        data ? MathUtils.lerp(LANE_START, LANE_END, travelled) : MathUtils.lerp(LANE_END, LANE_START, travelled),
        0.75 - falling,
        data ? DATA_LANE : ACK_LANE,
      );
      dummy.scale.setScalar((data ? 0.62 : 0.32) * Math.max(0.001, 1 - falling / 1.5));
      dummy.updateMatrix();
      mesh.setMatrixAt(count, dummy.matrix);
      mesh.setColorAt(count, lost ? COLORS.lost : !data ? COLORS.ack : retransmission ? COLORS.retransmission : COLORS.data);
      count++;
    }

    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PACKETS]} frustumCulled={false} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial emissive="#ffffff" emissiveIntensity={0.08} />
    </instancedMesh>
  );
}

/** Segments and ACKs of the running simulation, crossing between the two hosts. */
export default function TcpStage({ simulation, ...stage }: StageProps & { simulation: TcpSimulation }) {
  return (
    <FreeCameraStage view={VIEW} {...stage}>
      <Block size={[21, 0.3, 5.4]} position={[0, -0.15, 0]} color={PALETTE.plate} />
      {[DATA_LANE, ACK_LANE].map((z) => (
        <Block key={z} size={[14.6, 0.1, 0.16]} position={[0, 0.05, z]} color={PALETTE.cable} outlined={false} />
      ))}
      <group position={[HOST_X, 0, 0]}>
        <Laptop />
      </group>
      <group position={[SERVER_X, 0, 0]}>
        <Server />
      </group>
      <Packets simulation={simulation} />
    </FreeCameraStage>
  );
}
