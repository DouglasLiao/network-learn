"use client"

import type { ExchangerId, RoutePlace } from "@/constants/email"
import Cable from "@/scenes/shared/Cable"
import { PALETTE } from "@/scenes/shared/palette"

import { ROUTE_LAYOUT } from "./layouts/post"
import PostStage, { type PostStageProps } from "./PostStage"

const { near, far } = ROUTE_LAYOUT.spots

type ExchangerStageProps = PostStageProps<RoutePlace> & {
  /** Whether the provider reaches the shop. */
  cable: boolean
  off: readonly ExchangerId[]
}

/** Routers that carry packets between the server of the sender and the ones of a shop. */
export default function ExchangerStage({ cable, ...props }: ExchangerStageProps) {
  return (
    <PostStage layout={ROUTE_LAYOUT} {...props}>
      <Cable from={near.position} to={far.position} color={cable ? undefined : PALETTE.threat} glowing={!cable} />
    </PostStage>
  )
}
