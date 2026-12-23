"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group } from "three"

import { MAIL_COLORS, type MailPlace, type MailTone } from "@/constants/email"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import { DEVICES } from "@/scenes/shared/devices"
import Envelope from "@/scenes/shared/Envelope"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, between, FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps } from "@/scenes/shared/types"

import { LETTER, PILE, ROADS, SPOTS, VIEW } from "./layouts/mail"

const PLACES = Object.entries(SPOTS)
const ANCHORS = Object.fromEntries(PLACES.map(([id, { position, labelHeight }]) => [id, atHeight(position, labelHeight)]))

type Playback = { progress: number }

/** Line or letter on its way, over the roofs. */
function Traveller({ from, to, tone, playback }: { from: MailPlace, to: MailPlace, tone: MailTone, playback: Playback }) {
  const letterRef = useRef<Group>(null)

  useFrame(() => {
    const t = playback.progress
    const [x, y, z] = between(SPOTS[from].position, SPOTS[to].position, t, LETTER.height)
    letterRef.current?.position.set(x, y + Math.sin(t * Math.PI) * LETTER.hop, z)
  })

  return (
    <group ref={letterRef} rotation={FACING_CAMERA} position={atHeight(SPOTS[from].position, LETTER.height)} scale={LETTER.size}>
      <Envelope color={readColor(MAIL_COLORS[tone])} />
    </group>
  )
}

function Pile({ at, count }: { at: MailPlace, count: number }) {
  const [x, , z] = SPOTS[at].position
  const [dx, , dz] = PILE.offset
  return Array.from({ length: Math.min(count, PILE.most) }, (_, i) => (
    <group key={i} position={[x + dx, PILE.base + i * PILE.gap, z + dz]} rotation={FACING_CAMERA} scale={PILE.size}>
      <group rotation={[-Math.PI / 2, 0, (i % 3) * 0.12]}>
        <Envelope color={at === "ana" ? PALETTE.threat : undefined} />
      </group>
    </group>
  ))
}

type MailStageProps = StageProps & {
  labels: readonly StageLabel[]
  /** Letters lying at each place. */
  piles: Readonly<Partial<Record<MailPlace, number>>>
  current: { from: MailPlace, to: MailPlace, tone: MailTone } | undefined
  /** Fraction of the way travelled, read on every frame. */
  playback: Playback
}

/** The two post offices of an e-mail, the sender and the DNS that tells where to go. */
export default function MailStage({ labels, piles, current, playback, ...stage }: MailStageProps) {
  const elementsRef = useRef<AnchoredElements>({})

  return (
    <FreeCameraStage view={VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />
      <Block size={[18, 0.3, 10]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      {ROADS.map(([from, to]) => (
        <Cable key={`${from}-${to}`} from={SPOTS[from].position} to={SPOTS[to].position} />
      ))}
      {PLACES.map(([id, { kind, position, scale }]) => {
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        )
      })}
      <Pile at="ana" count={piles.ana ?? 0} />
      <Pile at="outbox" count={piles.outbox ?? 0} />
      <Pile at="inbox" count={piles.inbox ?? 0} />
      {current && <Traveller from={current.from} to={current.to} tone={current.tone} playback={playback} />}
    </FreeCameraStage>
  )
}
