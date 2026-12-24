"use client"

import { useMemo, useRef } from "react"
import type { Group } from "three"

import { journeyOf, JOURNEYS } from "@/content/journeys"
import type { Stop, StopId } from "@/content/lessons"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import { atHeight } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import SceneCanvas from "@/scenes/shared/SceneCanvas"
import StageLabels from "@/scenes/shared/StageLabels"
import type { Vec3 } from "@/scenes/shared/types"

import Director from "./Director"
import StopEffect from "./effects/StopEffect"
import NetworkMap from "./NetworkMap"
import Packet from "./Packet"
import SteppingStones from "./SteppingStones"
import { alongTheMaps, MAPS, placeOf, shotAt } from "./world"

/** World position of each label that a stop may show. */
function anchorsAt(stop: StopId): Record<string, Vec3> {
  const journey = journeyOf(stop).id
  const [x, , z] = alongTheMaps(placeOf(journey))
  const placed = ([left, height, near]: Vec3): Vec3 => [left + x, height, near + z]
  return Object.fromEntries([
    ...Object.entries(MAPS[journey].nodes).map(([id, node]) => [id, placed(atHeight(node.position, node.labelHeight))]),
    ...(shotAt(stop).tags ?? []).map(({ id, position }) => [id, placed(position)]),
  ])
}

/** Every map side by side, staged for the current stop of a journey. */
export default function NetworkScene({ stop, panelHidden }: { stop: Stop, panelHidden: boolean }) {
  const journey = journeyOf(stop.id).id
  const { nodes, core } = MAPS[journey]
  const { focus, tags = [], effects = [] } = shotAt(stop.id)
  const worldRef = useRef<Group>(null)
  const labelsRef = useRef<AnchoredElements>({})
  const place = alongTheMaps(placeOf(journey))

  const anchors = useMemo(() => anchorsAt(stop.id), [stop.id])

  const labels = [
    ...Object.entries(nodes).map(([id, { label }]) => ({ id, text: label, visible: focus.includes(id) })),
    ...tags.map(({ id, text }) => ({ id, text })),
  ]

  return (
    <>
      <SceneCanvas>
        {/* Drawn by the scene, unlike in the lessons, to change along with the trip between maps. */}
        <color attach="background" args={[PALETTE.background]} />
        <Director stop={stop.id} panelHidden={panelHidden} worldRef={worldRef} />
        <AnchorProjector anchors={anchors} elementsRef={labelsRef} parentRef={worldRef} />
        <group ref={worldRef}>
          {JOURNEYS.map(({ id }) => (
            <group key={id} position={alongTheMaps(placeOf(id))} userData={{ place: placeOf(id) }}>
              <NetworkMap map={MAPS[id]} />
            </group>
          ))}
          <SteppingStones />
          <group position={place}>
            <Packet stop={stop} core={core} />
            {effects.map((effect, i) => (
              <StopEffect key={`${stop.id}-${i}`} effect={effect} />
            ))}
          </group>
        </group>
      </SceneCanvas>
      <StageLabels elementsRef={labelsRef} labels={labels} bold={false} />
    </>
  )
}
