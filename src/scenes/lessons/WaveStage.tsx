"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useTranslations } from "next-intl"
import { Color, MathUtils } from "three"

import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, RECEIVER, SENDER, SERVER_SCALE, VIEW, WAVE, WAVE_TRAVEL } from "./layouts/signal"

const Laptop = DEVICES.laptop
const Server = DEVICES.server

const ORIGINAL = new Color(PALETTE.signal)
const REBUILT = new Color(PALETTE.lowSignal)
const SAMPLE = new Color(PALETTE.outline)

type Wave = (progress: number) => number

type WaveStageProps = StageProps & {
  wave: Wave
  /** Second wave, drawn over the first one. */
  rebuilt?: Wave
  /** Highlighted values, from 0 to 1 along the way. */
  samples?: readonly { at: number, value: number }[]
  /** Whether the wave travels to the receiver, instead of standing still. */
  travelling?: boolean
  /** Text between the two ends. */
  medium: string
}

/** Continuous waves between two computers. */
export default function WaveStage({ wave, rebuilt, samples = [], travelling = false, medium, ...stage }: WaveStageProps) {
  const t = useTranslations("signal.lab.nodes")
  const elementsRef = useRef<AnchoredElements>({})
  const labels = [
    { id: "sender", text: t("sender") },
    { id: "middle", text: medium },
    { id: "receiver", text: t("receiver") },
  ]

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[19.4, 0.3, 7]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <group position={SENDER}>
        <Laptop />
      </group>
      <group position={RECEIVER} scale={SERVER_SCALE}>
        <Server />
      </group>
      <Waves wave={wave} rebuilt={rebuilt} samples={samples} travelling={travelling} speed={stage.speed} />
    </FreeCameraStage>
  )
}

type WavesProps = Required<Pick<WaveStageProps, "wave" | "samples" | "travelling" | "speed">> & { rebuilt?: Wave }

function Waves({ wave, rebuilt, samples, travelling, speed }: WavesProps) {
  const travelledRef = useRef(0)
  useFrame((_, elapsed) => {
    if (travelling) travelledRef.current = (travelledRef.current + (elapsed * speed) / WAVE_TRAVEL.time) % 1
  })

  const draw = (place: PlaceCube) => {
    const put = (position: number, voltage: number, size: number, color: Color) => {
      const [x, , z] = onScreen(MathUtils.lerp(WAVE.start, WAVE.end, position), 0)
      place([x, WAVE.height + voltage * WAVE_TRAVEL.amplitude, z], size, color)
    }
    const { points } = WAVE_TRAVEL
    for (let i = 0; i < points; i++) {
      const position = i / points
      const progress = travelling ? MathUtils.euclideanModulo(travelledRef.current - position, 1) : position
      put(position, wave(progress), WAVE.cubeSize, ORIGINAL)
      if (rebuilt) put(position, rebuilt(progress), WAVE.cubeSize, REBUILT)
    }
    for (const { at, value } of samples) put(at, value, WAVE_TRAVEL.sampleSize, SAMPLE)
  }

  return <Cubes draw={draw} />
}
