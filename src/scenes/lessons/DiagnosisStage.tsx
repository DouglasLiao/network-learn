"use client"

import { useMemo, useRef } from "react"
import { Color } from "three"

import type { ColorToken } from "@/constants/colors"
import type { DiagnosisPlace } from "@/constants/wifi"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import RadioWaves from "@/scenes/shared/RadioWaves"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { DIAGNOSIS_CABLES, DIAGNOSIS_SPOTS, DIAGNOSIS_VIEW, HOME_RADIO, PROBE } from "./layouts/diagnosis"

const SPOTS = Object.entries(DIAGNOSIS_SPOTS)
const ANCHORS = Object.fromEntries(SPOTS.map(([id, { position, labelHeight }]) => [id, atHeight(position, labelHeight)]))

type DiagnosisStageProps = StageProps & {
  labels: readonly StageLabel[]
  /** A step that ends where it starts drops the packet there. */
  current: { from: DiagnosisPlace, to: DiagnosisPlace, color: ColorToken } | undefined
  /** Fraction of the way travelled, read on every frame. */
  playback: { progress: number }
}

/** The way from a notebook to a page, on which a test goes as far as it can. */
export default function DiagnosisStage({ labels, current, playback, ...stage }: DiagnosisStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const paint = useMemo(() => new Color(readColor(current?.color ?? "packet")), [current?.color])

  const draw = (place: PlaceCube) => {
    if (!current) return
    const [from, to] = [DIAGNOSIS_SPOTS[current.from].position, DIAGNOSIS_SPOTS[current.to].position]
    const t = playback.progress
    if (from === to) place(atHeight(from, PROBE.height * 2 * (1 - t)), PROBE.size * (1 - t), paint)
    else place(between(from, to, t, PROBE.height), PROBE.size, paint)
  }

  return (
    <FreeCameraStage view={DIAGNOSIS_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} current={current} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[17.6, 0.3, 9]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {DIAGNOSIS_CABLES.map(([from, to]) => (
        <Cable key={to} from={DIAGNOSIS_SPOTS[from].position} to={DIAGNOSIS_SPOTS[to].position} />
      ))}
      {SPOTS.map(([id, { kind, position, scale }]) => {
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      <RadioWaves center={DIAGNOSIS_SPOTS.router.position} {...HOME_RADIO} />
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
