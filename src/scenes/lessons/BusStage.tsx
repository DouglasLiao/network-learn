"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import { BUS_POSITIONS, HOSTS } from "@/constants/link"
import type { MediumState, SharedMedium } from "@/engines/link/shared-medium"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { alongCable, ANCHORS, CABLE, STATIONS, VIEW } from "./layouts/bus"

const Laptop = DEVICES.laptop

const FRAME = new Color(PALETTE.frame)
const DISTURBED = new Color(PALETTE.threat)

/** What each point of the cable carries right now. Two signals at once ruin each other. */
function drawSignals(medium: SharedMedium, place: PlaceCube) {
  for (let i = 0; i < CABLE.points; i++) {
    const position = (i + 0.5) / CABLE.points
    const signals = medium.heardAt(position)
    if (signals.length === 0) continue
    const disturbed = signals.length > 1 || signals[0].kind === "jam"
    place(alongCable(position, CABLE.height), CABLE.cubeSize, disturbed ? DISTURBED : FRAME)
  }
}

type BusStageProps = StageProps & { medium: SharedMedium, stations: MediumState["stations"] }

/** Four computers on a single cable, as in the first Ethernet networks. */
export default function BusStage({ medium, stations, ...stage }: BusStageProps) {
  const t = useTranslations("link.lab.status")
  const elementsRef = useRef<AnchoredElements>({})
  const labels = HOSTS.map((id) => ({ id, text: `${id}: ${t(stations[id].status)}` }))

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      <Block size={[19, 0.3, 17]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <Cable from={alongCable(-0.03)} to={alongCable(1.03)} thickness={CABLE.thickness} glowing />
      {HOSTS.map((id) => (
        <group key={id}>
          <Cable from={alongCable(BUS_POSITIONS[id])} to={STATIONS[id]} thickness={0.14} glowing />
          <group position={STATIONS[id]}>
            <Laptop />
          </group>
        </group>
      ))}
      <Cubes draw={(place) => drawSignals(medium, place)} />
    </FreeCameraStage>
  )
}
