"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import { DISCARD_VISIBLE_FOR, HOSTS, type HostId } from "@/constants/link"
import { portOf } from "@/engines/link/lesson-frame"
import type { LanFrame, Outcome, SwitchedLan } from "@/engines/link/switched-lan"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import { fallen } from "@/scenes/shared/falling"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, FRAME, POSITIONS, SWITCH, VIEW } from "./layouts/link"

const Laptop = DEVICES.laptop
const Switch = DEVICES.switch

const GOOD = new Color(PALETTE.frame)
const DAMAGED = new Color(PALETTE.threat)
const IGNORED = new Color(PALETTE.ignored)

function colorOf({ direction, corrupted, progress, discardedFor }: LanFrame) {
  if (discardedFor !== null && direction === "to-host") return IGNORED
  // Noise hits halfway through the first cable.
  return corrupted && (direction === "to-host" || progress > 0.5) ? DAMAGED : GOOD
}

function drawFrames({ frames }: SwitchedLan, place: PlaceCube) {
  for (const frame of frames) {
    const fromSwitch = frame.direction === "to-host" ? frame.progress : 1 - frame.progress
    const { drop, scale } = fallen(frame.discardedFor, DISCARD_VISIBLE_FOR)
    place(
      between(SWITCH.position, POSITIONS[frame.host as HostId], fromSwitch, FRAME.height - drop),
      FRAME.size * scale,
      colorOf(frame),
    )
  }
}

type LinkStageProps = StageProps & {
  lan: SwitchedLan
  outcomes: Readonly<Record<string, Outcome>>
}

/** Four computers around one switch. Labels tell what each one did with the latest frame. */
export default function LinkStage({ lan, outcomes, ...stage }: LinkStageProps) {
  const t = useTranslations("link.lab")
  const elementsRef = useRef<AnchoredElements>({})
  const labels = [
    { id: "switch", text: t("modes.switch") },
    ...HOSTS.map((id) => {
      const outcome = outcomes[id]
      return { id, text: `${id}: ${outcome ? t(`outcomes.${outcome}`) : t("port", { port: portOf(id) })}`, outcome }
    }),
  ]

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      <Block size={[16.5, 0.3, 17]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {HOSTS.map((id) => (
        <Cable key={id} from={SWITCH.position} to={POSITIONS[id]} thickness={0.14} glowing />
      ))}
      {HOSTS.map((id) => (
        <group key={id} position={POSITIONS[id]}>
          <Laptop />
        </group>
      ))}
      <group position={SWITCH.position} scale={SWITCH.scale}>
        <Switch />
      </group>
      <Cubes draw={(place) => drawFrames(lan, place)} />
    </FreeCameraStage>
  )
}
