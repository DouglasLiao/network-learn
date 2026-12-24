import { MAIL_TIME_ON_SCREEN } from "@/constants/email"
import {
  configure,
  send,
  START,
  type IdentitySettings,
  type IdentityState,
  type IdentityStep,
} from "@/engines/email/authentication"

import { useConversation } from "./useConversation"

/** Sends honest and forged messages to a server that checks who they come from. */
export function useIdentity() {
  const { state, play, ...conversation } = useConversation<IdentityState, IdentityStep>(START, MAIL_TIME_ON_SCREEN)

  return {
    ...conversation,
    identity: state,
    send: () => play(send),
    configure: (change: Partial<IdentitySettings>) => play((identity) => ({ state: configure(identity, change), steps: [] })),
  }
}
