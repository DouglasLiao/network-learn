"use client"

import { useMemo, useRef } from "react"
import { QuadraticBezierLine } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { Object3D, QuadraticBezierCurve3, Vector3, type InstancedMesh } from "three"

import { HIDDEN_SCALE, STREAM } from "@/constants/scene"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

const dummy = new Object3D()

type Curve = QuadraticBezierCurve3

function placeAlongCurve(curve: Curve, mesh: InstancedMesh, count: number, time: number, direction: 1 | -1) {
  for (let i = 0; i < count; i++) {
    const t = (time + i / count) % 1
    curve.getPoint(direction === 1 ? t : 1 - t, dummy.position)
    // Shrink at both ends instead of popping in and out.
    dummy.scale.setScalar(Math.max(HIDDEN_SCALE, Math.min(1, Math.sin(t * Math.PI) * 4)))
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }
  mesh.instanceMatrix.needsUpdate = true
}

/** End-to-end conversation: data segments go out, smaller acknowledgements come back. */
export default function DataStream({ from, middle, to }: { from: Vec3, middle: Vec3, to: Vec3 }) {
  const curve = useMemo(
    () => new QuadraticBezierCurve3(new Vector3(...from), new Vector3(...middle), new Vector3(...to)),
    [from, middle, to],
  )
  const segmentsRef = useRef<InstancedMesh>(null)
  const acksRef = useRef<InstancedMesh>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime * 0.16
    if (segmentsRef.current) placeAlongCurve(curve, segmentsRef.current, STREAM.segments, time, 1)
    if (acksRef.current) placeAlongCurve(curve, acksRef.current, STREAM.acks, time, -1)
  })

  return (
    <>
      <QuadraticBezierLine
        start={curve.v0}
        end={curve.v2}
        mid={curve.v1}
        color={PALETTE.outline}
        lineWidth={1.5}
        dashed
        dashSize={0.4}
        gapSize={0.3}
      />
      <instancedMesh ref={segmentsRef} args={[undefined, undefined, STREAM.segments]} frustumCulled={false}>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshBasicMaterial color={PALETTE.segment} />
      </instancedMesh>
      <instancedMesh ref={acksRef} args={[undefined, undefined, STREAM.acks]} frustumCulled={false}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshBasicMaterial color={PALETTE.led} />
      </instancedMesh>
    </>
  )
}
