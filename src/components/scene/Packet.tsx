"use client";

import { useRef, type RefObject } from "react";
import { Edges } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";

import { HEADERS, type HeaderId } from "@/content/lessons";

import type { Journey } from "./journey";
import { PALETTE } from "./palette";
import { headersAt, packetAt, shotAt, stopIndexAt } from "./shots";

const SHELL_SIZE: Record<HeaderId, number> = { tcp: 0.74, ip: 0.98, eth: 1.22 };
const HIDDEN = 0.001;

/** Application data at the core, with one translucent shell per protocol header. */
export default function Packet({ journeyRef }: { journeyRef: RefObject<Journey> }) {
  const packetRef = useRef<Group>(null);
  const shellRefs = useRef<Partial<Record<HeaderId, Group | null>>>({});

  useFrame(({ clock }, delta) => {
    const packet = packetRef.current;
    if (!packet) return;

    const { position, reducedMotion } = journeyRef.current;
    const index = stopIndexAt(position);
    const settle = (from: number, to: number) => (reducedMotion ? to : MathUtils.damp(from, to, 7, delta));

    packetAt(position, packet.position);
    if (!reducedMotion) packet.position.y += Math.sin(clock.elapsedTime * 2) * 0.06;

    // On the wire the packet is no longer an object: the signal effect takes over.
    packet.scale.setScalar(settle(packet.scale.x, shotAt(index).effect === "signal" ? HIDDEN : 1));

    const headers = headersAt(index);
    for (const { id } of HEADERS) {
      const shell = shellRefs.current[id];
      shell?.scale.setScalar(settle(shell.scale.x, headers.includes(id) ? 1 : HIDDEN));
    }
  });

  return (
    <group ref={packetRef}>
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshBasicMaterial color={PALETTE.packet} />
        <Edges color={PALETTE.dark} lineWidth={1.5} />
      </mesh>
      {HEADERS.map(({ id, color }) => (
        <group
          key={id}
          scale={HIDDEN}
          ref={(shell) => {
            shellRefs.current[id] = shell;
          }}
        >
          <mesh>
            <boxGeometry args={[SHELL_SIZE[id], SHELL_SIZE[id], SHELL_SIZE[id]]} />
            <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} />
            <Edges color={color} lineWidth={2.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
