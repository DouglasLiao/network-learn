"use client";

import { useRef } from "react";
import { QuadraticBezierLine } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Object3D, QuadraticBezierCurve3, Vector3, type InstancedMesh } from "three";

import { PALETTE } from "../palette";
import { NODES } from "../topology";

const START = new Vector3(NODES.host.position[0], 3.4, NODES.host.position[2]);
const END = new Vector3(NODES.server.position[0], 5.2, NODES.server.position[2]);
const MIDDLE = new Vector3(2.5, 14, 1);
const CURVE = new QuadraticBezierCurve3(START, MIDDLE, END);

const SEGMENTS = 5;
const ACKS = 3;
const dummy = new Object3D();

function placeAlongCurve(mesh: InstancedMesh, count: number, time: number, direction: 1 | -1) {
  for (let i = 0; i < count; i++) {
    const t = (time + i / count) % 1;
    CURVE.getPoint(direction === 1 ? t : 1 - t, dummy.position);
    // Shrink at both ends instead of popping in and out.
    dummy.scale.setScalar(Math.max(0.001, Math.min(1, Math.sin(t * Math.PI) * 4)));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/** End-to-end conversation: data segments go out, smaller acknowledgements come back. */
export default function TcpStream({ still }: { still: boolean }) {
  const segmentsRef = useRef<InstancedMesh>(null);
  const acksRef = useRef<InstancedMesh>(null);

  useFrame(({ clock }) => {
    const time = still ? 0.1 : clock.elapsedTime * 0.16;
    if (segmentsRef.current) placeAlongCurve(segmentsRef.current, SEGMENTS, time, 1);
    if (acksRef.current) placeAlongCurve(acksRef.current, ACKS, time, -1);
  });

  return (
    <>
      <QuadraticBezierLine
        start={START}
        end={END}
        mid={MIDDLE}
        color={PALETTE.outline}
        lineWidth={1.5}
        dashed
        dashSize={0.4}
        gapSize={0.3}
      />
      <instancedMesh ref={segmentsRef} args={[undefined, undefined, SEGMENTS]} frustumCulled={false}>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshBasicMaterial color="#ff8462" />
      </instancedMesh>
      <instancedMesh ref={acksRef} args={[undefined, undefined, ACKS]} frustumCulled={false}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshBasicMaterial color={PALETTE.led} />
      </instancedMesh>
    </>
  );
}
