"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Node from "./Node";
import Packet from "./Packet";
import { NODES, PACKET_PATH } from "./topology";

gsap.registerPlugin(ScrollTrigger);

/**
 * Drives the packet mesh and the active-node highlight from scroll
 * progress. Lives outside the R3F tree so it can read/write a plain
 * THREE.Mesh ref without re-rendering React on every scroll tick.
 */
function ScrollDriver({
  packetRef,
  onProgress,
}: {
  packetRef: React.RefObject<THREE.Mesh | null>;
  onProgress: (t: number) => void;
}) {
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: "#scroll-content",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const t = self.progress; // 0 -> 1 across the whole page
        onProgress(t);
        if (packetRef.current) {
          const point = PACKET_PATH.getPointAt(Math.min(Math.max(t, 0), 1));
          packetRef.current.position.copy(point);
          packetRef.current.position.y += 0.1 + Math.sin(t * Math.PI * 6) * 0.08;
          packetRef.current.rotation.x += 0.02;
          packetRef.current.rotation.y += 0.03;
        }
      },
    });

    return () => trigger.kill();
  }, [packetRef, onProgress]);

  return null;
}

export default function ScrollScene() {
  const packetRef = useRef<THREE.Mesh>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleProgress = (t: number) => {
    const idx = Math.min(NODES.length - 1, Math.floor(t * NODES.length));
    setActiveIndex(idx);
  };

  return (
    <div className="fixed inset-0 -z-10">
      <Canvas shadows camera={{ position: [0, 2.5, 9], fov: 45 }}>
        <color attach="background" args={["#0b1120"]} />
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="city" />

        {NODES.map((node, i) => (
          <Node
            key={node.id}
            position={node.position}
            label={node.label}
            color={node.color}
            active={i === activeIndex}
          />
        ))}

        <Packet ref={packetRef} />

        {/* Fixed cable/line between nodes */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[8.4, 0.03, 0.03]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 2.6}
          maxPolarAngle={Math.PI / 2.1}
          minAzimuthAngle={-0.6}
          maxAzimuthAngle={0.6}
        />

        <ScrollDriver packetRef={packetRef} onProgress={handleProgress} />
      </Canvas>
    </div>
  );
}
