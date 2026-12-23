"use client"

import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, OrthographicCamera, Vector3 } from "three"

import { JOURNEY_LAYOUT, STILL_FRAME } from "@/constants/scene"
import { ISOMETRIC_OFFSET } from "@/scenes/shared/camera"

import type { Journey } from "./journey"
import { frameAt, stopIndexAt, type Framing } from "./timeline"

const { desktopMinWidth, panelWidth, railWidth, mobileSceneShare } = JOURNEY_LAYOUT

const DIRECTION = ISOMETRIC_OFFSET
const RIGHT = new Vector3(1, 0, -1).normalize()
const UP = new Vector3().crossVectors(DIRECTION, RIGHT).normalize()
const ORIGIN = new Vector3()

/** Eases the journey position and frames each shot in the area the text leaves free. */
export default function Director({ journeyRef }: { journeyRef: RefObject<Journey> }) {
  const framingRef = useRef<Framing>({ target: new Vector3(), width: 1, height: 1 })

  // Mounted first in the scene, so the position is up to date for every other component.
  useFrame(({ camera, size }, delta) => {
    if (!(camera instanceof OrthographicCamera)) return

    const journey = journeyRef.current
    if (journey.reducedMotion) {
      // One still frame per stop: after the packet arrived, before the camera leaves.
      journey.position = stopIndexAt(journey.target) + STILL_FRAME
    } else {
      journey.position = MathUtils.damp(journey.position, journey.target, 6, delta)
    }

    const framing = framingRef.current
    frameAt(journey.position, framing)

    const desktop = size.width >= desktopMinWidth
    const freeWidth = desktop ? size.width - panelWidth - railWidth : size.width
    const freeHeight = desktop ? size.height : size.height * mobileSceneShare
    const zoom = Math.min(freeWidth / framing.width, freeHeight / framing.height)

    const shiftRight = desktop ? (panelWidth - railWidth) / 2 : 0
    const shiftUp = (size.height - freeHeight) / 2

    camera.position
      .copy(framing.target)
      .addScaledVector(RIGHT, -shiftRight / zoom)
      .addScaledVector(UP, -shiftUp / zoom)
      .add(DIRECTION)
    camera.quaternion.setFromRotationMatrix(camera.matrix.lookAt(DIRECTION, ORIGIN, camera.up))
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  })

  return null
}

