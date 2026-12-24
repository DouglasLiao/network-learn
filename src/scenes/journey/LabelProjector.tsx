"use client"

import type { RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Vector3, type Group } from "three"

import { MAX_FRAME_TIME } from "@/constants/interface"
import { ARRIVAL_DISTANCE, DEVICE_TOP, HIDDEN_SCALE, JOURNEY_LAYOUT, PACKET_REACH } from "@/constants/scene"
import type { AnchoredElements } from "@/scenes/shared/AnchorProjector"
import { raiseLabels, type RaisedLabel } from "@/scenes/shared/raiseLabels"

import type { MapNode } from "./maps/types"

const { desktopMinWidth, panelWidth, railWidth, menuHeight } = JOURNEY_LAYOUT

const point = new Vector3()

type LabelProjectorProps = {
  /** Devices with the label showing. */
  nodes: readonly (readonly [id: string, node: MapNode])[]
  elementsRef: RefObject<AnchoredElements>
  /** Same parent as the devices, so both positions compare. */
  packetRef: RefObject<Group | null>
  panelHidden: boolean
  /** False puts the labels in place at once. */
  animated: boolean
}

/** Keeps each label over its device, lit while the packet is there. Must run after the camera moved. */
export default function LabelProjector({ nodes, elementsRef, packetRef, panelHidden, animated }: LabelProjectorProps) {
  useFrame(({ camera, size }, delta) => {
    const packet = packetRef.current
    const map = packet?.parent
    if (!packet || !map) return
    camera.updateMatrixWorld()
    map.updateWorldMatrix(true, false)

    /** Pixels from the corner of the canvas to a point of the map. */
    const project = (x: number, y: number, z: number) => {
      map.localToWorld(point.set(x, y, z)).project(camera)
      return { x: ((point.x + 1) / 2) * size.width, y: ((1 - point.y) / 2) * size.height }
    }

    const labels = nodes.flatMap(([id, { kind, position: [x, , z], scale = 1, clearance = 0 }]): RaisedLabel[] => {
      const element = elementsRef.current[id]
      if (!element) return []
      const near = Math.hypot(packet.position.x - x, packet.position.z - z) < ARRIVAL_DISTANCE
      element.dataset.active = `${near && packet.scale.x > HIDDEN_SCALE}`
      const top = DEVICE_TOP[kind] * scale
      const touch = project(x, top, z)
      return [{ element, ...touch, clearance: touch.y - project(x, top + clearance, z).y }]
    })

    const center = project(packet.position.x, packet.position.y, packet.position.z)
    const reach = PACKET_REACH * packet.scale.x * camera.zoom
    const obstacle = packet.scale.x > HIDDEN_SCALE
      ? { left: center.x - reach, right: center.x + reach, top: center.y - reach, bottom: center.y + reach }
      : null
    const desktop = size.width >= desktopMinWidth
    const left = desktop && !panelHidden ? panelWidth : 0
    const right = desktop ? size.width - railWidth : size.width
    const top = desktop ? 0 : menuHeight
    raiseLabels(labels, { left, right, top }, animated ? Math.min(delta, MAX_FRAME_TIME) : Infinity, obstacle)
  })

  return null
}
