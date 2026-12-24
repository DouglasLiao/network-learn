"use client"

import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, MathUtils, type Group } from "three"

import { PACKET_TIME, PHRASE_TIME, TALK_FATES } from "@/constants/voice"
import type { VoiceClock } from "@/engines/voice/clock"
import type { Talk } from "@/engines/voice/talk"
import { readColor } from "@/lib/colors"
import AnchorProjector, { type AnchoredElements } from "@/scenes/shared/AnchorProjector"
import Block from "@/scenes/shared/Block"
import Cubes, { type PlaceCube } from "@/scenes/shared/Cubes"
import { DEVICES } from "@/scenes/shared/devices"
import Equalizer from "@/scenes/shared/Equalizer"
import FreeCameraStage from "@/scenes/shared/FreeCameraStage"
import { atHeight, FACING_CAMERA, onScreen } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import StageLabels, { type StageLabel } from "@/scenes/shared/StageLabels"
import type { StageProps, Vec3 } from "@/scenes/shared/types"

import { BELT, EAR, EAR_PHONE, TALK_GROUND, TALK_VIEW, WAIT_MARK } from "./layouts/voice"

const { phone: Phone } = DEVICES
const ON_THE_WAY = new Color(PALETTE.packet)
const SLOT = new Color(PALETTE.cable)
const COLORS = {
  heard: new Color(readColor(TALK_FATES.heard.color)),
  hidden: new Color(readColor(TALK_FATES.hidden.color)),
  late: new Color(readColor(TALK_FATES.late.color)),
  lost: new Color(readColor(TALK_FATES.lost.color)),
}
const TOP = BELT.height + BELT.thickness / 2
/** How fast the mark slides to the wait of another sentence. Higher is faster. */
const MARK_EASE = 7

/** Place on the belt of what will be heard in so many milliseconds. */
const beltAt = (left: number, height: number) => onScreen(EAR.right - left / EAR.perUnit, 0, height)

const EAR_ANCHOR = { ear: atHeight(EAR_PHONE, -0.9) }
const MARK_ANCHOR: Record<string, Vec3> = { mark: [0, WAIT_MARK.labelHeight, 0] }

type TalkStageProps = StageProps & {
  labels: readonly StageLabel[]
  talk: Talk
  /** Read on every frame. */
  clock: VoiceClock
  playing: boolean
}

/**
 * A belt of time that ends at the ear. Each piece gets its place when it is spoken, by the mark, and the packet has to
 * fall into it before the end. The farther the mark, the longer the wait.
 */
export default function TalkStage({ labels, talk: { packets, waits }, clock, playing, ...stage }: TalkStageProps) {
  const elementsRef = useRef<AnchoredElements>({})

  const draw = (place: PlaceCube) => {
    if (!playing) return
    const { now } = clock
    for (const { sent, arrives, plays, fate } of packets) {
      if (now < sent) continue
      const left = plays - now
      const missing = arrives === null || now < arrives
      if (left > 0) {
        if (missing) {
          place(beltAt(left, TOP + BELT.slot / 2), BELT.slot, SLOT)
        } else {
          const above = Math.max(0, 1 - (now - arrives) / BELT.dropTime) * BELT.drop
          place(beltAt(left, TOP + BELT.cube / 2 + above), BELT.cube, ON_THE_WAY)
        }
      } else if (-left < BELT.dropTime) {
        // Heard, repeated or missing: it leaves the end of the belt in the color of its fate.
        const size = fate === "heard" || fate === "hidden" ? BELT.cube : BELT.slot
        place(beltAt(left, TOP + BELT.cube / 2), size, COLORS[fate])
      }
      if (arrives !== null && arrives > plays && now >= arrives && now < arrives + BELT.dropTime) {
        // Its place is gone, so it falls past the end.
        const t = (now - arrives) / BELT.dropTime
        place(beltAt(-60, (TOP + BELT.drop) * (1 - t)), BELT.cube, COLORS.late)
      }
    }
  }

  const soundNow = () => {
    if (!playing) return false
    const piece = packets.find(({ plays }) => clock.now >= plays && clock.now < plays + PACKET_TIME)
    return piece?.fate === "heard" || piece?.fate === "hidden"
  }

  return (
    <FreeCameraStage view={TALK_VIEW} overlay={<StageLabels elementsRef={elementsRef} labels={labels} />} {...stage}>
      <AnchorProjector anchors={EAR_ANCHOR} elementsRef={elementsRef} />
      <Block size={[TALK_GROUND[0], 0.3, TALK_GROUND[1]]} position={[0, -0.15, 0]} rotation={FACING_CAMERA} color={PALETTE.plate} />
      <Block
        size={[EAR.length, BELT.thickness, BELT.depth]}
        position={onScreen(EAR.right - EAR.length / 2, 0, BELT.height)}
        rotation={FACING_CAMERA}
        color={PALETTE.dark}
      />
      <WaitMark waits={waits} clock={clock} elementsRef={elementsRef} speed={stage.speed} />
      <group position={EAR_PHONE}>
        <Phone />
      </group>
      <Equalizer center={atHeight(EAR_PHONE, 3.6)} hasSound={soundNow} />
      <Cubes draw={draw} />
    </FreeCameraStage>
  )
}

type WaitMarkProps = { waits: readonly number[], clock: VoiceClock, elementsRef: RefObject<AnchoredElements>, speed: number }

/** Gate over the belt that slides to the wait of the sentence being spoken. */
function WaitMark({ waits, clock, elementsRef, speed }: WaitMarkProps) {
  const markRef = useRef<Group>(null)

  useFrame((_, elapsed) => {
    const mark = markRef.current
    if (!mark) return
    const phrase = Math.min(waits.length - 1, Math.floor(clock.now / PHRASE_TIME))
    const [x, y, z] = beltAt(waits[phrase], TOP)
    mark.position.set(
      MathUtils.damp(mark.position.x, x, MARK_EASE, elapsed * speed),
      y,
      MathUtils.damp(mark.position.z, z, MARK_EASE, elapsed * speed),
    )
  })

  return (
    <>
      <AnchorProjector anchors={MARK_ANCHOR} elementsRef={elementsRef} parentRef={markRef} />
      <group ref={markRef} position={beltAt(waits[0], TOP)}>
        {[-1, 1].map((side) => (
          <Block
            key={side}
            size={[WAIT_MARK.thickness, WAIT_MARK.height, WAIT_MARK.thickness]}
            position={onScreen(0, (side * WAIT_MARK.depth) / 4, WAIT_MARK.height / 2)}
            rotation={FACING_CAMERA}
            color={PALETTE.screen}
          />
        ))}
        <Block
          size={[WAIT_MARK.thickness, WAIT_MARK.thickness, WAIT_MARK.depth]}
          position={[0, WAIT_MARK.height, 0]}
          rotation={FACING_CAMERA}
          color={PALETTE.screen}
        />
      </group>
    </>
  )
}
