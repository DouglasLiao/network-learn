"use client"

import { useRef, type ReactNode } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import FreeCameraStage from "@/components/lesson/FreeCameraStage"
import type { StageProps } from "@/components/lesson/LessonStage"
import AnchorProjector, { type AnchoredElements } from "@/components/scene/AnchorProjector"
import Block from "@/components/scene/Block"
import { DEVICES } from "@/components/scene/devices"
import { onScreen } from "@/components/scene/isometric"
import { PALETTE } from "@/components/scene/palette"
import { currentLayer, LAYER_ORDER, type DeskState } from "@/lib/arrival/desk"
import type { LayerId } from "@/lib/arrival/frame"

import { LAYERS } from "./layers"

const Server = DEVICES.server

const VIEW = { width: 21, height: 11.5 }
const SERVER_AT = 8.4
const GAP = 0.12
const HEIGHT = 1.7

type Piece = { id: string, layer: LayerId, label: string, width: number }

/** In the order they appear on the wire: the frame check comes last. */
const PIECES: readonly Piece[] = [
  { id: "eth", layer: "eth", label: LAYERS.eth.label, width: 2.4 },
  { id: "ip", layer: "ip", label: LAYERS.ip.label, width: 2.6 },
  { id: "tcp", layer: "tcp", label: LAYERS.tcp.label, width: 2.6 },
  { id: "http", layer: "http", label: LAYERS.http.label, width: 3.8 },
  { id: "fcs", layer: "eth", label: "FCS", width: 1.4 },
]

/** Centers along the screen, for a train that starts at the left edge. */
const CENTERS = PIECES.map(({ width }, i) =>
  PIECES.slice(0, i).reduce((left, piece) => left + piece.width + GAP, -8.4) + width / 2,
)

const ANCHORS = Object.fromEntries(PIECES.map(({ id }, i) => [id, onScreen(CENTERS[i], 0, HEIGHT + 1)]))

type MovingProps = {
  /** Where to go, and how big to be there. */
  target: { x: number, y: number, scale: number }
  startX: number
  instant: boolean
  children: ReactNode
}

/** Slides its contents to the target, slowing down as it gets there. */
function Moving({ target, startX, instant, children }: MovingProps) {
  const groupRef = useRef<Group>(null)

  useFrame((_, elapsed) => {
    const group = groupRef.current
    if (!group) return
    const approach = (from: number, to: number) => (instant ? to : MathUtils.damp(from, to, 7, elapsed))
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

  const labels = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {PIECES.map(({ id, layer, label }) => (
        <span
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element
          }}
          className="node-label font-semibold"
          data-visible={!isRemoved(layer)}
          data-settled={layer === current}
        >
          {label}
        </span>
      ))}
    </div>
  )

  return (
    <FreeCameraStage view={VIEW} overlay={labels} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      {/* Turned to face the camera, so that x runs along the screen. */}
      <group rotation={[0, Math.PI / 4, 0]}>
        <Block size={[20.4, 0.3, 6]} position={[0, -0.15, 0]} color={PALETTE.plate} />
        <group key={number}>
          {PIECES.map(({ id, layer, width }, i) => (
            <Moving
              key={id}
              startX={CENTERS[i] - 16}
              target={{ x: CENTERS[i], y: isRemoved(layer) ? 5 : 0, scale: isRemoved(layer) ? 0 : 1 }}
              instant={reducedMotion}
            >
              <Block
                size={[width, HEIGHT, 1.7]}
                position={[0, HEIGHT / 2, 0]}
                color={verdict?.fault?.layer === layer ? PALETTE.threat : LAYERS[layer].color}
              />
            </Moving>
          ))}
        </group>
      </group>
      <group position={onScreen(SERVER_AT, 0)} scale={0.85}>
        <Server />
      </group>
    </FreeCameraStage>
  )
}
