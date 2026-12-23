"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { OrthographicCamera, Vector3 } from "three"

import { MAX_FRAME_TIME } from "@/constants/interface"
import { JOURNEY_LAYOUT } from "@/constants/scene"
import { ISOMETRIC_OFFSET } from "@/scenes/shared/camera"

import { Flight } from "./flight"

const { desktopMinWidth, panelWidth, railWidth, mobileSceneShare } = JOURNEY_LAYOUT

const DIRECTION = ISOMETRIC_OFFSET
const RIGHT = new Vector3(1, 0, -1).normalize()
const UP = new Vector3().crossVectors(DIRECTION, RIGHT).normalize()
const ORIGIN = new Vector3()

/** Flies the camera to the shot of the current stop, framed in the area the text leaves free. */
export default function Director({ stop, still }: { stop: number, still: boolean }) {
  const flightRef = useRef<Flight | null>(null)

  useFrame(({ camera, size }, delta) => {
    if (!(camera instanceof OrthographicCamera)) return

    const flight = (flightRef.current ??= new Flight(stop))
    if (still) flight.jump(stop)
    else flight.advance(stop, Math.min(delta, MAX_FRAME_TIME))

    const desktop = size.width >= desktopMinWidth
    const freeWidth = desktop ? size.width - panelWidth - railWidth : size.width
    const freeHeight = desktop ? size.height : size.height * mobileSceneShare
    const zoom = Math.min(freeWidth / flight.width, freeHeight / flight.height)

    const shiftRight = desktop ? (panelWidth - railWidth) / 2 : 0
    const shiftUp = (size.height - freeHeight) / 2

    camera.position
      .copy(flight.target)
      .addScaledVector(RIGHT, -shiftRight / zoom)
      .addScaledVector(UP, -shiftUp / zoom)
      .add(DIRECTION)
    camera.quaternion.setFromRotationMatrix(camera.matrix.lookAt(DIRECTION, ORIGIN, camera.up))
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  })

  return null
}

