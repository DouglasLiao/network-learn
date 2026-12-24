"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color, MathUtils } from "three"

import { attenuation, createNoise } from "@/engines/signal/channel"
import type { RepeatingLine } from "@/engines/signal/line"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import {
  ANCHORS,
  MIDDLE,
  NOISE_SAMPLES,
  RECEIVER,
  SENDER,
  SERVER_SCALE,
  VIEW,
  WAVE,
} from "./layouts/signal"

const Laptop = DEVICES.laptop
const Server = DEVICES.server

const HIGH = new Color(PALETTE.signal)
const LOW = new Color(PALETTE.lowSignal)
const NOISE = Array.from({ length: NOISE_SAMPLES }, createNoise(1))

/** The voltage at each point of the cable, right now. */
function drawWave({ progress, state: { config, transmission } }: RepeatingLine, place: PlaceCube) {
  const { distance, noise, repeater } = config
  const { sent } = transmission
  const step = Math.floor(progress * WAVE.points)
  for (let i = 0; i < WAVE.points; i++) {
    const position = i / WAVE.points
    const sinceRebuilt = repeater ? position % 0.5 : position
    const level = sent[Math.floor(MathUtils.euclideanModulo(progress - position, 1) * sent.length)]
    const voltage = level * attenuation(sinceRebuilt * distance) + NOISE[(i * 7 + step * 13) % NOISE.length] * noise
    const [x, , z] = onScreen(MathUtils.lerp(WAVE.start, WAVE.end, position), 0)
    place([x, WAVE.height + voltage * WAVE.amplitude, z], WAVE.cubeSize, level > 0 ? HIGH : LOW)
  }
}

/** A cable with the signal drawn over it, as an oscilloscope would show it. */
export default function SignalStage({ line, ...stage }: StageProps & { line: RepeatingLine }) {
  const t = useTranslations("signal.lab.nodes")
  const elementsRef = useRef<AnchoredElements>({})
  const { distance, repeater } = line.state.config
  const labels = [
    { id: "sender", text: t("sender") },
    { id: "middle", text: repeater ? t("repeater", { distance: distance / 2 }) : t("cable", { distance }) },
    { id: "receiver", text: t("receiver") },
  ]

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      <Block size={[19.4, 0.3, 7]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <Cable from={SENDER} to={RECEIVER} thickness={0.2} glowing />
      <group position={SENDER}>
        <Laptop />
      </group>
      <group position={RECEIVER} scale={SERVER_SCALE}>
        <Server />
      </group>
      {repeater && (
        <group position={MIDDLE}>
          <Block size={[1.1, 0.7, 1.1]} position={[0, 0.35, 0]} color={PALETTE.switch} />
          <Block size={[0.3, 0.12, 0.02]} position={[0, 0.4, 0.57]} color={PALETTE.led} outlined={false} glowing />
        </group>
      )}
      <Cubes draw={(place) => drawWave(line, place)} />
    </FreeCameraStage>
  )
}
