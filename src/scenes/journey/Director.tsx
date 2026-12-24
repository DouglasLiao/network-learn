"use client"

import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, MathUtils, OrthographicCamera, Vector3, type Group } from "three"

import { MAX_FRAME_TIME } from "@/constants/interface"
import { JOURNEY_LAYOUT, MAP_SPACING } from "@/constants/scene"
import { journeyOf } from "@/content/journeys"
import type { StopId } from "@/content/lessons"
import { readColor } from "@/lib/colors"
import { ISOMETRIC_OFFSET } from "@/scenes/shared/camera"

import { Flight } from "./flight"
import { alongTheMaps } from "./world"

const { desktopMinWidth, panelWidth, railWidth, arrowsHeight, mobileSceneShare, mobileFullShare, panelEase } = JOURNEY_LAYOUT

const VERTICAL = new Vector3(0, 1, 0)
const ORIGIN = new Vector3()
const direction = new Vector3()
const right = new Vector3()
const up = new Vector3()
const ground = new Color()

type DirectorProps = {
  stop: StopId
  panelHidden: boolean
  /** False cuts from shot to shot instead of flying. */
  animated: boolean
  worldRef: RefObject<Group | null>
}

/**
 * Flies the camera to the shot of the current stop, framed in the area the text leaves free. Between journeys it is
 * the world that slides: the camera stays near the origin, and so do the light and its shadows.
 */
export default function Director({ stop, panelHidden, animated, worldRef }: DirectorProps) {
  const flightRef = useRef<Flight | null>(null)
  /** Share of its area that the text takes, from 0 (hidden) to 1. */
  const panelRef = useRef(panelHidden ? 0 : 1)

  useFrame(({ camera, size, scene }, delta) => {
    if (!(camera instanceof OrthographicCamera)) return

    const arriving = flightRef.current === null
    const flight = (flightRef.current ??= new Flight(stop))
    const step = Math.min(delta, MAX_FRAME_TIME)
    if (animated) flight.advance(stop, step)
    else flight.settle(stop)

    worldRef.current?.position.set(...alongTheMaps(-flight.place))
    // Maps too far to be seen cost nothing.
    worldRef.current?.children.forEach((map) => {
      const { place } = map.userData
      if (typeof place === "number") map.visible = Math.abs(place - flight.place) < MAP_SPACING
    })
    if (scene.background instanceof Color) {
      ground.set(readColor(journeyOf(stop).ground))
      scene.background.lerp(ground, arriving || !animated ? 1 : 1 - Math.exp(-3 * delta))
    }

    const desktop = size.width >= desktopMinWidth
    const panel = (panelRef.current = MathUtils.damp(panelRef.current, panelHidden ? 0 : 1, panelEase, animated ? step : Infinity))
    const textWidth = panelWidth * panel
    const freeWidth = desktop ? size.width - textWidth - railWidth : size.width
    const freeHeight = desktop ? size.height : (size.height - arrowsHeight) * MathUtils.lerp(mobileFullShare, mobileSceneShare, panel)
    const zoom = Math.min(freeWidth / flight.width, freeHeight / flight.height)

    const shiftRight = desktop ? (textWidth - railWidth) / 2 : 0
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
