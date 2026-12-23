"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Object3D, type Color, type InstancedMesh } from "three";

import type { Vec3 } from "./topology";

const CAPACITY = 256;
const dummy = new Object3D();

export type PlaceCube = (position: Vec3, size: number, color: Color) => void;

/** Moving cubes drawn in a single call. On every frame, `draw` places the ones that exist. */
export default function Cubes({ draw }: { draw: (place: PlaceCube) => void }) {
  const meshRef = useRef<InstancedMesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    let count = 0;
    draw((position, size, color) => {
      if (count === CAPACITY) return;
      dummy.position.set(...position);
      dummy.scale.setScalar(Math.max(0.001, size));
      dummy.updateMatrix();
      mesh.setMatrixAt(count, dummy.matrix);
      mesh.setColorAt(count, color);
      count++;
    });
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, CAPACITY]} frustumCulled={false} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial emissive="#ffffff" emissiveIntensity={0.08} />
    </instancedMesh>
  );
}
