import { CALL_TIME_ON_SCREEN, type FormatsId, type PhonePlace } from "@/constants/voice"
import {
  answer,
  dial,
  hangUp,
  move,
  refuse,
  START,
  withFormats,
  type CallState,
  type CallStep,
} from "@/engines/voice/call"

import { useConversation } from "./useConversation"

/** Two phones and the server that introduces them. */
export function useCall() {
  const { state, play, ...conversation } = useConversation<CallState, CallStep>(START, CALL_TIME_ON_SCREEN)

  return {
    ...conversation,
    call: state,
    dial: () => play(dial),
    answer: () => play(answer),
    refuse: () => play(refuse),
    hangUp: () => play(hangUp),
    move: (place: PhonePlace | null) => play((call) => move(call, place)),
    chooseFormats: (formats: FormatsId) => play((call) => ({ state: withFormats(call, formats), steps: [] })),
  }
}
