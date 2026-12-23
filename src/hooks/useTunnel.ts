import { VPN_TIME_ON_SCREEN } from "@/constants/vpn"
import {
  send,
  START,
  withSettings,
  type TunnelSettings,
  type TunnelState,
  type TunnelStep,
} from "@/engines/vpn/tunnel"

import { useConversation } from "./useConversation"

/** Sends packets through a VPN, or around it. */
export function useTunnel() {
  const { play, ...conversation } = useConversation<TunnelState, TunnelStep>(START, VPN_TIME_ON_SCREEN)

  return {
    ...conversation,
    send: () => play(send),
    configure: (change: Partial<TunnelSettings>) =>
      play((state) => ({ state: withSettings(state, change), steps: [] })),
  }
}
