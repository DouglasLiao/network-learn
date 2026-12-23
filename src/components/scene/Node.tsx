"use client";

import { Text } from "@react-three/drei";

type NodeProps = {
  position: [number, number, number];
  label: string;
  color?: string;
  active?: boolean;
};

/**
 * A single network device in the topology (host, switch, server...).
 * Swap the geometry/material here later for a real glTF model
 * (from Blender / Quaternius / Meshy / Spline export).
 */
export default function Node({ position, label, color = "#38bdf8", active = false }: NodeProps) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow scale={active ? 1.15 : 1}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={active ? color : "#000000"}
          emissiveIntensity={active ? 0.6 : 0}
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>
      <Text
        position={[0, 1, 0]}
        fontSize={0.28}
        color="#e2e8f0"
        anchorX="center"
        anchorY="bottom"
      >
        {label}
      </Text>
    </group>
  );
}
