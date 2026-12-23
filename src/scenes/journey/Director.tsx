"use client"

import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, OrthographicCamera, Vector3, type Group } from "three"

import { MAX_FRAME_TIME } from "@/constants/interface"
import { JOURNEY_LAYOUT, MAP_SPACING } from "@/constants/scene"
import { journeyOf } from "@/content/journeys"
import type { StopId } from "@/content/lessons"
import { readColor } from "@/lib/colors"
import { ISOMETRIC_OFFSET } from "@/scenes/shared/camera"

import { Flight } from "./flight"
import { alongTheMaps, MAPS } from "./world"

const { desktopMinWidth, panelWidth, railWidth, mobileSceneShare } = JOURNEY_LAYOUT

const VERTICAL = new Vector3(0, 1, 0)
const ORIGIN = new Vector3()
const direction = new Vector3()
const right = new Vector3()
const up = new Vector3()
const ground = new Color()

/**
 * Flies the camera to the shot of the current stop, framed in the area the text leaves free. Between journeys it is
 * the world that slides: the camera stays near the origin, and so do the light and its shadows.
 */
export default function Director({ stop, worldRef }: { stop: StopId, worldRef: RefObject<Group | null> }) {
  const flightRef = useRef<Flight | null>(null)

  useFrame(({ camera, size, scene }, delta) => {
    if (!(camera instanceof OrthographicCamera)) return

    const arriving = flightRef.current === null
    const flight = (flightRef.current ??= new Flight(stop))
    flight.advance(stop, Math.min(delta, MAX_FRAME_TIME))

    worldRef.current?.position.set(...alongTheMaps(-flight.place))
    // Maps too far to be seen cost nothing.
    worldRef.current?.children.forEach((map) => {
      const { place } = map.userData
      if (typeof place === "number") map.visible = Math.abs(place - flight.place) < MAP_SPACING
    })
    if (scene.background instanceof Color) {
      ground.set(readColor(MAPS[journeyOf(stop).id].theme.ground))
      scene.background.lerp(ground, arriving ? 1 : 1 - Math.exp(-3 * delta))
    }

    const desktop = size.width >= desktopMinWidth
    const freeWidth = desktop ? size.width - panelWidth - railWidth : size.width
    const freeHeight = desktop ? size.height : size.height * mobileSceneShare
    const zoom = Math.min(freeWidth / flight.width, freeHeight / flight.height)

    const shiftRight = desktop ? (panelWidth - railWidth) / 2 : 0
    const shiftUp = (size.height - freeHeight) / 2

    direction.copy(ISOMETRIC_OFFSET).applyAxisAngle(VERTICAL, flight.swing)
    right.crossVectors(VERTICAL, direction).normalize()
    up.crossVectors(direction, right).normalize()

    camera.position
      .copy(flight.target)
      .addScaledVector(right, -shiftRight / zoom)
      .addScaledVector(up, -shiftUp / zoom)
      .add(direction)
    camera.quaternion.setFromRotationMatrix(camera.matrix.lookAt(direction, ORIGIN, camera.up))
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  })

  return null
}
