"use client"

import { useMemo, useRef } from "react"
import { useTranslations } from "next-intl"
import type { Group } from "three"

import { journeyOf, JOURNEYS } from "@/content/journeys"
import type { Stop, StopId } from "@/content/lessons"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import { PALETTE } from "@/scenes/shared/palette"
import SceneCanvas from "@/scenes/shared/SceneCanvas"
import StageLabels from "@/scenes/shared/StageLabels"
import type { Vec3 } from "@/scenes/shared/types"

import Director from "./Director"
import StopEffect from "./effects/StopEffect"
import LabelProjector from "./LabelProjector"
import NetworkMap from "./NetworkMap"
import Packet from "./Packet"
import SteppingStones from "./SteppingStones"
import StillClock from "./StillClock"
import { alongTheMaps, MAPS, placeOf, shotAt } from "./world"

/** World position of the labels that do not name a device. */
function anchorsAt(stop: StopId): Record<string, Vec3> {
  const [x, , z] = alongTheMaps(placeOf(journeyOf(stop).id))
  return Object.fromEntries((shotAt(stop).tags ?? []).map(({ id, position: [left, height, near] }) => [id, [left + x, height, near + z]]))
}

type NetworkSceneProps = { stop: Stop, panelHidden: boolean, animated: boolean }

/** Every map side by side, staged for the current stop of a journey. */
export default function NetworkScene({ stop, panelHidden, animated }: NetworkSceneProps) {
  const t = useTranslations()
  const journey = journeyOf(stop.id).id
  const { nodes, core } = MAPS[journey]
  const { focus, tags = [], effects = [] } = shotAt(stop.id)
  const worldRef = useRef<Group>(null)
  const packetRef = useRef<Group>(null)
  const labelsRef = useRef<AnchoredElements>({})
  const tagsRef = useRef<AnchoredElements>({})
  const place = alongTheMaps(placeOf(journey))

  const anchors = useMemo(() => anchorsAt(stop.id), [stop.id])

  /** The ids of a map are not known to the types, but its test looks for the name of each one. */
  const nameOf = (id: string) => t(`maps.${journey}.${id}` as "maps.pagina.host")
  const labels = Object.keys(nodes).map((id) => ({ id, text: nameOf(id), visible: focus.includes(id) }))
  const named = Object.entries(nodes).filter(([id]) => focus.includes(id))

  return (
    <>
      <SceneCanvas>
        {/* Drawn by the scene, unlike in the lessons, to change along with the trip between maps. */}
        <color attach="background" args={[PALETTE.background]} />
        <StillClock still={!animated} />
        <Director stop={stop.id} panelHidden={panelHidden} animated={animated} worldRef={worldRef} />
        <AnchorProjector anchors={anchors} elementsRef={tagsRef} parentRef={worldRef} />
        <group ref={worldRef}>
          {JOURNEYS.map(({ id }) => (
            <group key={id} position={alongTheMaps(placeOf(id))} userData={{ place: placeOf(id) }}>
              <NetworkMap map={MAPS[id]} />
            </group>
          ))}
          <SteppingStones />
          <group position={place}>
            <Packet stop={stop} core={core} animated={animated} packetRef={packetRef} />
            {effects.map((effect, i) => (
              <StopEffect key={`${stop.id}-${i}`} effect={effect} />
            ))}
          </group>
        </group>
        <LabelProjector nodes={named} elementsRef={labelsRef} packetRef={packetRef} panelHidden={panelHidden} animated={animated} />
      </SceneCanvas>
      <StageLabels elementsRef={tagsRef} labels={tags.map(({ id }) => ({ id, text: nameOf(id), settled: false }))} />
      {/* The start has no layer, so its labels take the color of the packet. */}
      <StageLabels elementsRef={labelsRef} labels={labels} color={stop.explore ? stop.color : "packet"} />
    </>
  )
}
