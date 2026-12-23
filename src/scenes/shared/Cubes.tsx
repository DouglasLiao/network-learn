"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Object3D, type Color, type InstancedMesh } from "three"

import { HIDDEN_SCALE, MAX_CUBES } from "@/constants/scene"

import { PALETTE } from "./palette"
import type { Vec3 } from "./types"

const dummy = new Object3D()

export type PlaceCube = (position: Vec3, size: number, color: Color) => void

/** Moving cubes drawn in a single call. On every frame, `draw` places the ones that exist, given the clock in seconds. */
export default function Cubes({ draw }: { draw: (place: PlaceCube, seconds: number) => void }) {
  const meshRef = useRef<InstancedMesh>(null)

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return
    let count = 0
    draw((position, size, color) => {
      if (count === MAX_CUBES) return
      dummy.position.set(...position)
      dummy.scale.setScalar(Math.max(HIDDEN_SCALE, size))
      dummy.updateMatrix()
      mesh.setMatrixAt(count, dummy.matrix)
      mesh.setColorAt(count, color)
      count++
    }, clock.elapsedTime)
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_CUBES]} frustumCulled={false} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial emissive={PALETTE.light} emissiveIntensity={0.08} />
    </instancedMesh>
  )
}
