"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import { PHASES } from "@/constants/application"
import type { Playback } from "@/engines/application/playback"
import type { Message, NodeId, Phase } from "@/engines/application/visit"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, LINKS, MESSAGE, NODE_IDS, NODES, SERVER_SCALE, VIEW } from "./layouts/application"

const Laptop = DEVICES.laptop
const Server = DEVICES.server

const COLORS = Object.fromEntries(PHASES.map(({ id, color }) => [id, new Color(readColor(color))])) as Record<
  Phase,
  Color
>

function drawMessage({ messages, index, progress }: Playback, place: PlaceCube) {
  const message = messages[index]
  if (!message) return
  const [from, to] = [NODES[message.from].position, NODES[message.to].position]
  place(between(from, to, progress, MESSAGE.height), MESSAGE.size, COLORS[message.phase])
}

type ApplicationStageProps = StageProps & {
  playback: Playback
  /** Message in transit, if any. */
  current: Message | undefined
}

/** Everyone who takes part in a visit: the DNS servers on the right, the site at the bottom. */
export default function ApplicationStage({ playback, current, ...stage }: ApplicationStageProps) {
  const t = useTranslations("application.lab.nodes")
  const elementsRef = useRef<AnchoredElements>({})
  const isTalking = (id: NodeId) => id === current?.from || id === current?.to

  const labels = NODE_IDS.map((id) => ({ id, text: t(id), settled: !current || isTalking(id) }))

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} current={current} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      <Block size={[18, 0.3, 24]} position={onScreen(0, 0.4, -0.15)} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {LINKS.map(([a, b]) => {
        const active = isTalking(a) && isTalking(b)
        return (
          <Cable
            key={`${a}-${b}`}
            from={NODES[a].position}
            to={NODES[b].position}
            color={active ? PALETTE.outline : PALETTE.cable}
            thickness={active ? 0.22 : 0.14}
            glowing
          />
        )
      })}
      {NODE_IDS.map((id) => (
        <group key={id} position={NODES[id].position} scale={id === "client" ? 1 : SERVER_SCALE}>
          {id === "client" ? <Laptop /> : <Server />}
        </group>
      ))}
      <Cubes draw={(place) => drawMessage(playback, place)} />
    </FreeCameraStage>
  )
}
