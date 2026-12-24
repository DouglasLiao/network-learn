"use client"

import type { CSSProperties, ReactNode, RefObject } from "react"

import type { ColorToken } from "@/constants/colors"
import { cssColor } from "@/lib/colors"

import type { AnchoredElements } from "./AnchorProjector"

export type StageLabel = {
  /** Anchor that the label follows. */
  id: string
  text: string
  /** False fades the label out. */
  visible?: boolean
  /** False draws the label as a secondary one. */
  settled?: boolean
  /** Result shown as a color, as in `.node-label[data-outcome]`. */
  outcome?: string
}

type StageLabelsProps = {
  elementsRef: RefObject<AnchoredElements>
  labels: readonly StageLabel[]
  /** Message on its way. The labels of both ends light up. */
  current?: { from: string, to: string }
  /** Color of the labels that light up. */
  color?: ColorToken
  /** Controls that are also anchored to the scene. */
  children?: ReactNode
}

/**
 * Names of the devices, over the canvas, each on a stem that rises from its own. The panels say the same in text, so
 * readers skip them.
 */
export default function StageLabels({ elementsRef, labels, current, color = "packet", children }: StageLabelsProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ "--lit": cssColor(color) } as CSSProperties}
    >
      {labels.map(({ id, text, visible, settled, outcome }) => (
        <div
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element
          }}
          aria-hidden="true"
          className="node-label"
          data-visible={visible}
          data-settled={settled}
          data-outcome={outcome}
          data-active={current ? current.from === id || current.to === id : undefined}
        >
          <span className="node-label-stem" />
          <span className="node-label-plate">{text}</span>
        </div>
      ))}
      {children}
    </div>
  )
}
