"use client"

import type { CSSProperties, RefObject } from "react"

import type { ColorToken } from "@/constants/colors"
import { cssColor } from "@/lib/colors"

export type MapLabel = { id: string, text: string, visible: boolean }

/** The parts of a label that follow the scene. */
export type LabelElements = Record<string, HTMLElement | null>

type MapLabelsProps = {
  elementsRef: RefObject<LabelElements>
  labels: readonly MapLabel[]
  /** Color of the label where the packet is. */
  color: ColorToken
}

/** Names of the devices, each on a stem that rises from its own. The panels say the same in text, so readers skip them. */
export default function MapLabels({ elementsRef, labels, color }: MapLabelsProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ "--layer": cssColor(color) } as CSSProperties}
      aria-hidden="true"
    >
      {labels.map(({ id, text, visible }) => (
        <div
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element
          }}
          className="map-label"
          data-visible={visible}
        >
          <span className="map-label-stem" />
          <span className="map-label-plate">{text}</span>
        </div>
      ))}
    </div>
  )
}
