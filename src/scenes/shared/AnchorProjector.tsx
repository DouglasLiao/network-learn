"use client"

import type { RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Vector3, type Camera, type Object3D } from "three"

import type { Vec3 } from "./types"

export type AnchoredElements = Record<string, HTMLElement | null>

const point = new Vector3()

/** Moves an element of the overlay to where a world position shows up. */
export function placeOver(element: HTMLElement, position: Vec3, camera: Camera, size: { width: number, height: number }) {
  point.set(...position).project(camera)
  const x = ((point.x + 1) / 2) * size.width
  const y = ((1 - point.y) / 2) * size.height
  element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
}

/**
 * Keeps DOM elements glued to world positions. The elements live next to the canvas, so they use
 * the page fonts and can be real controls. Must run after the camera moved.
 */
export default function AnchorProjector({
  anchors,
  elementsRef,
  parentRef,
}: {
  anchors: Readonly<Record<string, Vec3>>
  elementsRef: RefObject<AnchoredElements>
  /** Group that the positions belong to, when it moves. */
  parentRef?: RefObject<Object3D | null>
}) {
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld()
    for (const id in anchors) {
      const element = elementsRef.current[id]
      if (!element) continue
      const [x, y, z] = anchors[id]
      const offset = parentRef?.current?.position
      placeOver(element, offset ? [x + offset.x, y + offset.y, z + offset.z] : anchors[id], camera, size)
    }
  })
  return null
}
