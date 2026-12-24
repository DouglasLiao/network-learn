"use client"

import { useLayoutEffect, useMemo, useRef } from "react"
import { Color, Object3D, type InstancedMesh } from "three"

import { ACCESS_POINT, FLOOR, MODULATION_COLORS } from "@/constants/wifi"
import { cellAt, centerOf, type Cell, type Reading } from "@/engines/wifi/coverage"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { between } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import RadioWaves from "@/scenes/shared/RadioWaves"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import {
  CLICK_SLACK,
  COVERAGE_VIEW,
  FLOW,
  HOUSE,
  LAPTOP,
  NEIGHBOR_SPOT,
  NEXT_DOOR,
  onFloor,
  ROUTER_SPOT,
  TILE,
  WALL_BLOCKS,
} from "./layouts/coverage"

const { laptop: Laptop, "home-router": HomeRouter } = DEVICES
const CELLS = FLOOR.columns * FLOOR.rows
const colorOf = ({ modulation }: Reading) => (modulation ? readColor(MODULATION_COLORS[modulation.name]) : PALETTE.cable)

type TilesProps = { readings: readonly Reading[], onPick: (cell: Cell) => void }

/** The floor, painted with what the network gives at each point. A click takes the notebook there. */
function Tiles({ readings, onPick }: TilesProps) {
  const meshRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new Object3D()
    const color = new Color()
    readings.forEach((reading, i) => {
      dummy.position.set(...onFloor(centerOf(cellAt(i)), -TILE.thickness / 2))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, color.set(colorOf(reading)))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [readings])

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, CELLS]}
      receiveShadow
      onClick={({ instanceId, delta }) => {
        if (instanceId !== undefined && delta <= CLICK_SLACK) onPick(cellAt(instanceId))
      }}
    >
      <boxGeometry args={[TILE.size, TILE.thickness, TILE.size]} />
      <meshLambertMaterial />
    </instancedMesh>
  )
}

type CoverageStageProps = StageProps & {
  labels: readonly StageLabel[]
  readings: readonly Reading[]
  /** Where the notebook is, and what it gets there. */
  cell: Cell
  reading: Reading
  /** Whether the neighbor uses the same band. */
  neighbor: boolean
  onPick: (cell: Cell) => void
}

/** A house without a roof, seen as the radio sees it. */
export default function CoverageStage({ labels, readings, cell, reading, neighbor, onPick, ...stage }: CoverageStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const at = centerOf(cell)
  const anchors = { router: ROUTER_SPOT.label, neighbor: NEIGHBOR_SPOT.label, laptop: onFloor(at, LAPTOP.labelHeight) }
  const color = colorOf(reading)
  const paint = useMemo(() => new Color(color), [color])

  const drawFlow = (place: PlaceCube, seconds: number) => {
    const count = Math.min(FLOW.max, Math.ceil(reading.yours / FLOW.perCube))
    for (let i = 0; i < count; i++) {
      const way = (seconds / FLOW.period + i / count) % 1
      place(between(onFloor(ACCESS_POINT), onFloor(at), way, FLOW.height), FLOW.size, paint)
    }
  }

  return (
    <FreeCameraStage view={COVERAGE_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={anchors} elementsRef={elementsRef} />
      {[HOUSE, NEXT_DOOR].map(({ center, size }, i) => (
        <Block key={i} size={size} position={center} color={PALETTE.plate} />
      ))}
      <Tiles readings={readings} onPick={onPick} />
      {WALL_BLOCKS.map(({ center, size }, i) => (
        <Block key={i} size={size} position={center} color={PALETTE.laptop} />
      ))}
      {[ROUTER_SPOT, NEIGHBOR_SPOT].map(({ position, scale }, i) => (
        <group key={i} position={position} scale={scale}>
          <HomeRouter />
        </group>
      ))}
      <group position={onFloor(at)} scale={LAPTOP.scale}>
        <Laptop />
      </group>
      <RadioWaves center={ROUTER_SPOT.position} height={FLOW.height} />
      {neighbor && <RadioWaves center={NEIGHBOR_SPOT.position} height={FLOW.height} color={PALETTE.threat} />}
      <Cubes draw={drawFlow} />
    </FreeCameraStage>
  )
}
