"use client";

import { forwardRef } from "react";
import * as THREE from "three";

/**
 * The traveling data packet. Position is driven externally by GSAP
 * (see ScrollScene.tsx), not by internal state, so the animation can
 * be tied precisely to scroll progress.
 */
const Packet = forwardRef<THREE.Mesh>(function Packet(_props, ref) {
  return (
    <mesh ref={ref} castShadow>
      <octahedronGeometry args={[0.28, 0]} />
      <meshStandardMaterial
        color="#f97316"
        emissive="#f97316"
        emissiveIntensity={0.9}
        roughness={0.2}
        metalness={0.4}
      />
    </mesh>
  );
});

export default Packet;
