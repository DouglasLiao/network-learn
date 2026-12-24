import { MAIL_TIME_ON_SCREEN } from "@/constants/email"
import { deliver, START, type RouteState, type RouteStep } from "@/engines/email/exchangers"

import { useConversation } from "./useConversation"

/** Sends messages to a domain whose servers and records can be changed. */
export function useExchangers() {
  const { state, play, ...conversation } = useConversation<RouteState, RouteStep>(START, MAIL_TIME_ON_SCREEN)

  return {
    ...conversation,
    route: state,
    deliver: (fresh: number) => play((route) => deliver(route, fresh)),
    configure: (change: Partial<RouteState>) => play((route) => ({ state: { ...route, ...change }, steps: [] })),
  }
}
