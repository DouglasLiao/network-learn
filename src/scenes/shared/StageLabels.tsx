"use client"

import type { ReactNode, RefObject } from "react"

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
  bold?: boolean
  /** Controls that are also anchored to the scene. */
  children?: ReactNode
}

/** Names of the devices, over the canvas. The panels say the same in text, so readers skip them. */
export default function StageLabels({ elementsRef, labels, bold = true, children }: StageLabelsProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {labels.map(({ id, text, visible, settled, outcome }) => (
        <span
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element
          }}
          aria-hidden="true"
          className={`node-label ${bold ? "font-semibold" : ""}`}
          data-visible={visible}
          data-settled={settled}
          data-outcome={outcome}
        >
          {text}
        </span>
      ))}
      {children}
    </div>
  )
}
