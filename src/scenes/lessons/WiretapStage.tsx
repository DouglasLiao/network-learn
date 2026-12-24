"use client"

import type { ComponentProps } from "react"

import type { ColorToken } from "@/constants/colors"
import { readColor } from "@/lib/colors"
import Block from "@/scenes/shared/Block"
import { atHeight } from "@/scenes/shared/isometric"

import AirStage from "./AirStage"
import { RECORDED } from "./layouts/air"

type WiretapStageProps = Omit<ComponentProps<typeof AirStage>, "layout" | "children"> & {
  layout: "join" | "twin"
  /** Color of each frame that Eva recorded, from the first one up. */
  recorded: readonly ColorToken[]
}

/** The air around a network, with what someone nearby takes out of it. */
export default function WiretapStage({ recorded, ...stage }: WiretapStageProps) {
  const { center, size, up } = RECORDED
  return (
    <AirStage {...stage}>
      {recorded.map((color, i) => (
        <Block key={i} size={[size, size, size]} position={atHeight(center, size / 2 + i * up)} color={readColor(color)} />
      ))}
    </AirStage>
  )
}
