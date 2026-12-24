import { useMemo, useRef, type ReactNode } from "react"

import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { LISTENING, PATH_GROUND, PATH_ROADS, PATH_SPOTS, PATH_VIEW } from "./layouts/voice"

const { phone: Phone, "home-router": Router } = DEVICES

type VoicePathProps = StageProps & {
  labels: readonly StageLabel[]
  draw: (place: PlaceCube, seconds: number) => void
  /** Who else is around: a server or a spy. */
  children: ReactNode
}

/** The way of the voice from house to house, shared by the two experiments about it. */
export default function VoicePath({ labels, draw, children, ...stage }: VoicePathProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const anchors = useMemo(
    () =>
      Object.fromEntries(
        Object.entries({ ...PATH_SPOTS, eve: LISTENING }).map(([id, { position, labelHeight }]): [string, Vec3] => [
          id,
          atHeight(position, labelHeight),
        ]),
      ),
    [],
  )

  return (
    <FreeCameraStage view={PATH_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      <Block size={[PATH_GROUND[0], 0.3, PATH_GROUND[1]]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {PATH_ROADS.map(([from, to]) => (
        <Cable key={`${from}:${to}`} from={PATH_SPOTS[from].position} to={PATH_SPOTS[to].position} />
      ))}
      {(["ana", "beto"] as const).map((id) => (
        <group key={id} position={PATH_SPOTS[id].position}>
          <Phone />
        </group>
      ))}
      {(["routerA", "routerB"] as const).map((id) => (
        <group key={id} position={PATH_SPOTS[id].position} scale={0.9}>
          <Router />
        </group>
      ))}
      {children}
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}
