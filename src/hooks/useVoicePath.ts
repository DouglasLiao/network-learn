import { PATH_TIME_ON_SCREEN, type Talker } from "@/constants/voice"
import { arrange, call, speak, START, type PathState, type PathStep } from "@/engines/voice/traversal"

import { useConversation } from "./useConversation"

/** Two phones behind their routers, looking for a way to each other. */
export function useVoicePath() {
  const { play, ...conversation } = useConversation<PathState, PathStep>(START, PATH_TIME_ON_SCREEN)

  return {
    ...conversation,
    call: () => play(call),
    speak: (who: Talker) => play((state) => speak(state, who)),
    arrange: (change: Partial<Pick<PathState, "network" | "offer">>) =>
      play((state) => ({ state: arrange(state, change), steps: [] })),
  }
}
