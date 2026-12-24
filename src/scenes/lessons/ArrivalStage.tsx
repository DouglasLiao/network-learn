"use client"

import { useRef, type ReactNode } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import { LAYER_ORDER, LAYERS, type LayerId } from "@/constants/arrival"
import { currentLayer, type DeskState } from "@/engines/arrival/desk"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import { DEVICES } from "@/scenes/shared/devices"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { ANCHORS, CENTERS, ENTRANCE, PIECE_HEIGHT, PIECES, REMOVED_HEIGHT, SERVER, VIEW } from "./layouts/arrival"

const Server = DEVICES.server

type MovingProps = {
  /** Where to go, and how big to be there. */
  target: { x: number, y: number, scale: number }
  startX: number
  instant: boolean
  speed: number
  children: ReactNode
}

/** Slides its contents to the target, slowing down as it gets there. */
function Moving({ target, startX, instant, speed, children }: MovingProps) {
  const groupRef = useRef<Group>(null)

  useFrame((_, elapsed) => {
    const group = groupRef.current
    if (!group) return
    const approach = (from: number, to: number) => (instant ? to : MathUtils.damp(from, to, 7, elapsed * speed))
    group.position.set(approach(group.position.x, target.x), approach(group.position.y, target.y), 0)
    group.scale.setScalar(approach(group.scale.x, target.scale))
    group.visible = group.scale.x > 0.02
  })

  return (
    <group ref={groupRef} position-x={startX}>
      {children}
    </group>
  )
}

type ArrivalStageProps = StageProps & { desk: DeskState, reducedMotion: boolean }

/** The packet on the server's desk, one block per header. Opened headers fly off. */
export default function ArrivalStage({ desk, reducedMotion, ...stage }: ArrivalStageProps) {
  const elementsRef = useRef<AnchoredElements>({})
  const { number, opened, verdict } = desk
  const current = currentLayer(desk)
  // The request itself stays on the desk after the last header is gone.
  const isRemoved = (layer: LayerId) => layer !== "http" && LAYER_ORDER.indexOf(layer) < opened

  const labels = PIECES.map(({ id, layer, label }) => ({
    id,
    text: label,
    visible: !isRemoved(layer),
    outcome: layer === current ? "main" : undefined,
  }))

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      <group rotation={FACING_CAMERA}>
        <Block size={[20.4, 0.3, 6]} position={[0, -0.15, 0]} color={PALETTE.plate} />
        <group key={number}>
          {PIECES.map(({ id, layer, width }, i) => (
            <Moving
              key={id}
              startX={CENTERS[i] - ENTRANCE}
              target={{ x: CENTERS[i], y: isRemoved(layer) ? REMOVED_HEIGHT : 0, scale: isRemoved(layer) ? 0 : 1 }}
              instant={reducedMotion}
              speed={stage.speed}
            >
              <Block
                size={[width, PIECE_HEIGHT, 1.7]}
                position={[0, PIECE_HEIGHT / 2, 0]}
                color={verdict?.fault?.layer === layer ? PALETTE.threat : readColor(LAYERS[layer].color)}
              />
            </Moving>
          ))}
        </group>
      </group>
      <group position={SERVER.position} scale={SERVER.scale}>
        <Server />
      </group>
    </FreeCameraStage>
  )
}
