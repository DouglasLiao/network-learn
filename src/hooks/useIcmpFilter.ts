import { STEP_TIME_ON_SCREEN, type FilterMessage, type FilterTestId, type RuleAction } from "@/constants/ping"
import { runTest, START, withRule, type FilterState, type FilterStep } from "@/engines/ping/filter"

import { useConversation } from "./useConversation"

/** A firewall that decides what to do with each kind of ICMP message, and the tests that show the price of it. */
export function useIcmpFilter() {
  const { play, ...conversation } = useConversation<FilterState, FilterStep>(START, STEP_TIME_ON_SCREEN)

  return {
    ...conversation,
    run: (test: FilterTestId) => play((state) => runTest(state, test)),
    setRule: (message: FilterMessage, action: RuleAction) =>
      play((state) => ({ state: withRule(state, message, action), steps: [] })),
  }
}
