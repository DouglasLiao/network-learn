import { NAME_TIME_ON_SCREEN } from "@/constants/vpn"
import { open, START, withSettings, type NameSettings, type NamesState, type NameStep } from "@/engines/vpn/names"

import { useConversation } from "./useConversation"

/** Opens sites through a VPN, choosing who translates their names. */
export function useNames() {
  const { play, ...conversation } = useConversation<NamesState, NameStep>(START, NAME_TIME_ON_SCREEN)

  return {
    ...conversation,
    open: () => play(open),
    configure: (change: Partial<NameSettings>) =>
      play((state) => ({ state: withSettings(state, change), steps: [] })),
  }
}
