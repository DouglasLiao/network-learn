"use client"

import { useMemo, useRef, type ReactNode } from "react"
import { Color } from "three"

import type { ColorToken } from "@/constants/colors"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import RadioWaves from "@/scenes/shared/RadioWaves"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { HOME_PLACES, JOIN_PLACES, MESSAGE, TWIN_PLACES, VIEW } from "./layouts/air"

const LAYOUTS = { join: JOIN_PLACES, home: HOME_PLACES, twin: TWIN_PLACES }

type AirStageProps = StageProps & {
  layout: keyof typeof LAYOUTS
  labels: readonly StageLabel[]
  /** Message in the air, if any. The one addressed to "all" reaches everybody. */
  current: { from: string, to: string, color: ColorToken } | undefined
  /** Fraction of the way travelled by that message, read on every frame. */
  playback: { progress: number }
  /** Anything else on the floor. */
  children?: ReactNode
}

/** Devices around a wireless router. Waves leave the sender in every direction, whoever the message is for. */
export default function AirStage({ layout, labels, current, playback, children, ...stage }: AirStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const places = LAYOUTS[layout]
  const anchors = useMemo(
    () => Object.fromEntries(places.map(({ id, position, labelHeight }) => [id, atHeight(position, labelHeight)])),
    [places],
  )
  const sender = current && places.find(({ id }) => id === current.from)
  const color = readColor(current?.color ?? "layer-physical")
  const cubeColor = useMemo(() => new Color(color), [color])

  const drawMessage = (place: PlaceCube) => {
    if (!current || !sender) return
    for (const { id, position } of places) {
      if (id === sender.id || (current.to !== "all" && current.to !== id)) continue
      place(between(sender.position, position, playback.progress, MESSAGE.height), MESSAGE.size, cubeColor)
    }
  }

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} current={current} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={[16.4, 0.3, 11]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {places.map(({ id, kind, position, scale }) => {
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      {sender && sender.kind !== "server" && <RadioWaves center={sender.position} height={MESSAGE.height} color={color} />}
      <Cubes draw={drawMessage} />
      {children}
    </FreeCameraStage>
  )
}
