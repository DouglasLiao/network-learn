"use client"

import { HOPS, type HopIndex, type RelayPlace } from "@/constants/email"
import Cable from "@/scenes/shared/Cable"
import { between } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import Tube from "@/scenes/shared/Tube"

import { CONNECTION, RELAY_LAYOUT } from "./layouts/post"
import PostStage, { type PostStageProps } from "./PostStage"

const { spots } = RELAY_LAYOUT
const endsOf = (hop: HopIndex) => [spots[HOPS[hop].from].position, spots[HOPS[hop].to].position] as const

function Passage({ hop }: { hop: HopIndex }) {
  const [from, to] = endsOf(hop)
  const { height, width, passage: [start, end] } = CONNECTION
  return <Tube from={between(from, to, start, height)} to={between(from, to, end, height)} color={PALETTE.segment} width={width} />
}

function BrokenPassage({ hop }: { hop: HopIndex }) {
  const [from, to] = endsOf(hop)
  const { ends, thickness } = CONNECTION
  return [
    [from, between(from, to, ends[0])] as const,
    [between(from, to, ends[1]), to] as const,
  ].map(([a, b], i) => <Cable key={i} from={a} to={b} color={PALETTE.threat} thickness={thickness} glowing />)
}

type RelayStageProps = PostStageProps<RelayPlace> & {
  /** Stretch whose connection is open, and the one whose connection was cut. */
  open: HopIndex | undefined
  broken: HopIndex | undefined
}

/** A message that changes hands twice, over a connection at a time. */
export default function RelayStage({ open, broken, ...props }: RelayStageProps) {
  return (
    <PostStage layout={RELAY_LAYOUT} {...props}>
      {open !== undefined && <Passage hop={open} />}
      {broken !== undefined && <BrokenPassage hop={broken} />}
    </PostStage>
  )
}
