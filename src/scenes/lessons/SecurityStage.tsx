"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import { DROP_VISIBLE_FOR } from "@/constants/security"
import type { Perimeter } from "@/engines/security/perimeter"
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

import { ANCHORS, LINKS, NODE_IDS, NODES, PLATES, TRAVELER, VIEW } from "./layouts/security"

const WANTED = new Color(PALETTE.legitimate)
const ATTACK = new Color(PALETTE.threat)

function drawTravelers({ travelers }: Perimeter, place: PlaceCube) {
  for (const { route, leg, progress, droppedFor, wanted } of travelers) {
    const [from, to] = [NODES[route[leg]].position, NODES[route[leg + 1]].position]
    const { drop, scale } = fallen(droppedFor, DROP_VISIBLE_FOR, TRAVELER.fallSpeed)
    place(between(from, to, progress, TRAVELER.height - drop), TRAVELER.size * scale, wanted ? WANTED : ATTACK)
  }
}

/** The Internet on the left, the company on the right, and one gate between them. */
export default function SecurityStage({ perimeter, ...stage }: StageProps & { perimeter: Perimeter }) {
  const t = useTranslations("security.lab.nodes")
  const elementsRef = useRef<AnchoredElements>({})

  const labels = NODE_IDS.map((id) => ({ id, text: t(id) }))

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      {PLATES.map(({ id, position, width }) => (
        <Block key={id} size={[width, 0.3, 22]} position={position} rotation={FACING_CAMERA} color={PALETTE.plate} />
      ))}
      {LINKS.map(([a, b]) => (
        <Cable key={`${a}-${b}`} from={NODES[a].position} to={NODES[b].position} thickness={0.14} glowing />
      ))}
      {NODE_IDS.map((id) => {
        const { kind, position, scale } = NODES[id]
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      <Cubes draw={(place) => drawTravelers(perimeter, place)} />
    </FreeCameraStage>
  )
}
