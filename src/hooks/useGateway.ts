import { VPN_TIME_ON_SCREEN, type EveAction, type Protection } from "@/constants/vpn"
import {
  release,
  replay,
  send,
  sendBurst,
  START,
  withProtection,
  type GatewayState,
  type SpyStep,
} from "@/engines/vpn/gateway"

import { useConversation } from "./useConversation"

/** Sends packets to a gateway while someone on the way tries to deceive it. */
export function useGateway() {
  const { play, ...conversation } = useConversation<GatewayState, SpyStep>(START, VPN_TIME_ON_SCREEN)

  return {
    ...conversation,
    send: (action: EveAction) => play((state) => send(state, action)),
    sendBurst: () => play(sendBurst),
    replay: () => play(replay),
    release: () => play(release),
    protect: (protection: Protection) => play(() => ({ state: withProtection(protection), steps: [] })),
  }
}
