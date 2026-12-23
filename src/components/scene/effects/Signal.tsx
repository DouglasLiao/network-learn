"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Object3D, type InstancedMesh } from "three";

/** "GET" in ASCII, the first bytes of the request. */
const BITS = "010001110100010101010100";
const FROM_X = 6.9;
const TO_X = 11.3;
const STEP = (TO_X - FROM_X) / BITS.length;
const HIGH = 1.1;
const LOW = 0.18;

const dummy = new Object3D();

/** Bits crossing the cable as two signal levels. */
export default function Signal({ still }: { still: boolean }) {
  const barsRef = useRef<InstancedMesh>(null);

  useFrame(({ clock }) => {
    const bars = barsRef.current;
    if (!bars) return;
    const offset = still ? 0 : (clock.elapsedTime * 2.5) % BITS.length;
    for (let i = 0; i < BITS.length; i++) {
      const slot = (i + offset) % BITS.length;
      const height = BITS[BITS.length - 1 - i] === "1" ? HIGH : LOW;
      dummy.position.set(FROM_X + (slot + 0.5) * STEP, 0.25 + height / 2, -7);
      dummy.scale.set(STEP * 0.86, height, 0.3);
      dummy.updateMatrix();
      bars.setMatrixAt(i, dummy.matrix);
    }
    bars.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={barsRef} args={[undefined, undefined, BITS.length]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial color="#ecd66a" emissive="#ecd66a" emissiveIntensity={0.35} />
    </instancedMesh>
  );
}
