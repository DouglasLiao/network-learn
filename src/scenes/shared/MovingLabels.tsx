"use client"

import type { RefObject } from "react"
import { useFrame } from "@react-three/fiber"

import { placeOver } from "./AnchorProjector"
import type { Vec3 } from "./types"

export type PlaceLabel = (position: Vec3, text: string) => void

type MovingLabelsProps = {
  /** Element over the canvas that receives the labels. */
  containerRef: RefObject<HTMLElement | null>
  draw: (place: PlaceLabel) => void
}

/** Text over things that come and go, like packets. On every frame, `draw` places what exists, without rendering React. */
export default function MovingLabels({ containerRef, draw }: MovingLabelsProps) {
  useFrame(({ camera, size }) => {
    const container = containerRef.current
    if (!container) return
    let count = 0
    draw((position, text) => {
      let element = container.children[count] as HTMLElement | undefined
      if (!element) {
        element = document.createElement("span")
        element.className = "packet-label"
        container.append(element)
      }
      if (element.textContent !== text) element.textContent = text
      element.hidden = false
      placeOver(element, position, camera, size)
      count++
    })
    for (let i = count; i < container.children.length; i++) (container.children[i] as HTMLElement).hidden = true
  })
  return null
}
