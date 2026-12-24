"use client"

import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Vector3, type Camera, type Object3D } from "three"

import { MAX_FRAME_TIME } from "@/constants/interface"
import { DEVICE_SEARCH, STANDING_LABEL } from "@/constants/scene"

import { centerLabel, plateOf, raiseLabels, type RaisedLabel } from "./raiseLabels"
import type { Vec3 } from "./types"

export type AnchoredElements = Record<string, HTMLElement | null>

const point = new Vector3()
const base = new Vector3()

/** Pixels from the corner of the canvas to a position. */
function onCanvas(position: Vector3, camera: Camera, size: { width: number, height: number }) {
  position.project(camera)
  return { x: ((position.x + 1) / 2) * size.width, y: ((1 - position.y) / 2) * size.height }
}

/** Moves an element of the overlay to where a world position shows up. */
export function placeOver(element: HTMLElement, position: Vec3, camera: Camera, size: { width: number, height: number }) {
  const { x, y } = onCanvas(point.set(...position), camera, size)
  centerLabel(element, x, y)
}

/** Top of the device that stands where the anchor is, when the anchor is over it, in world coordinates. */
function findTop(devices: readonly Object3D[], [x, y, z]: Vec3) {
  for (const device of devices) {
    device.getWorldPosition(base)
    if (Math.hypot(base.x - x, base.z - z) > DEVICE_SEARCH.distance) continue
    const top = device.localToWorld(point.set(0, device.userData.deviceTop, 0))
    return y - base.y >= (top.y - base.y) * STANDING_LABEL ? top : null
  }
  return null
}

/**
 * Keeps DOM elements glued to world positions. The elements live next to the canvas, so they use
 * the page fonts and can be real controls. Must run after the camera moved. A label over a device goes on a stem that
 * rises from its top; the others stay centered on their anchor.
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
  const foundRef = useRef<{ anchors: object | null, frames: number, devices: Object3D[] }>({ anchors: null, frames: 0, devices: [] })

  useFrame(({ camera, size, scene }, delta) => {
    camera.updateMatrixWorld()

    // Devices come and go with the state of the lesson, but not on every frame.
    const found = foundRef.current
    if (found.anchors !== anchors || found.frames-- <= 0) {
      const devices: Object3D[] = []
      scene.traverse((object) => {
        if ("deviceTop" in object.userData) devices.push(object)
      })
      foundRef.current = { anchors, frames: DEVICE_SEARCH.frames, devices }
    }

    const raised: RaisedLabel[] = []
    for (const id in anchors) {
      const element = elementsRef.current[id]
      if (!element) continue
      const [x, y, z] = anchors[id]
      const offset = parentRef?.current?.position
      const anchor: Vec3 = offset ? [x + offset.x, y + offset.y, z + offset.z] : anchors[id]
      const top = plateOf(element) && element.dataset.visible !== "false" ? findTop(foundRef.current.devices, anchor) : null
      if (top) raised.push({ element, ...onCanvas(top, camera, size) })
      else placeOver(element, anchor, camera, size)
    }
    // The panel beside a lesson shifts the picture by half of its width.
    const covered = "view" in camera && camera.view?.enabled ? camera.view.offsetX * 2 : 0
    raiseLabels(raised, { left: 0, right: size.width - covered, top: 0 }, Math.min(delta, MAX_FRAME_TIME))
  })
  return null
}
