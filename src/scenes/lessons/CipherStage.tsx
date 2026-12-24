"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { Color } from "three"

import type { Delivery } from "@/engines/security/delivery"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, PARCEL, PEOPLE, PERSON_IDS, VIEW } from "./layouts/ciphers"

const SEALED = new Color(PALETTE.legitimate)
const COPY = new Color(PALETTE.threat)

function drawParcels({ legs }: Delivery, place: PlaceCube) {
  for (const { from, to, progress } of legs) {
    place(
      between(PEOPLE[from].position, PEOPLE[to].position, progress, PARCEL.height),
      PARCEL.size,
      to === "eve" ? COPY : SEALED,
    )
  }
}

/** Alice writes to Bob through a router where Eve is listening. */
export default function CipherStage({ courier, ...stage }: StageProps & { courier: Delivery }) {
  const t = useTranslations("security.lab.people")
  const elementsRef = useRef<AnchoredElements>({})
  const labels = PERSON_IDS.map((id) => ({ id, text: t(id) }))

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[18.4, 0.3, 16]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {(["alice", "bob", "eve"] as const).map((id) => (
        <Cable key={id} from={PEOPLE[id].position} to={PEOPLE.router.position} thickness={0.14} glowing />
      ))}
      {PERSON_IDS.map((id) => {
        const { kind, position } = PEOPLE[id]
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position}>
            <Device />
          </group>
        )
      })}
      <Cubes draw={(place) => drawParcels(courier, place)} />
    </FreeCameraStage>
  )
}
