import { STEP_TIME_ON_SCREEN, type NeighborTarget } from "@/constants/ping"
import { ping, START, toggleTv, wait, type LanState, type LanStep } from "@/engines/ping/neighbors"

import { useConversation } from "./useConversation"

/** Pings inside a house, where ARP finds the MAC of who receives each frame. */
export function useNeighbors() {
  const { play, ...conversation } = useConversation<LanState, LanStep>(START, STEP_TIME_ON_SCREEN)

  return {
    ...conversation,
    send: (target: NeighborTarget) => play((state) => ping(state, target)),
    wait: (seconds: number) => play((state) => ({ state: wait(state, seconds), steps: [] })),
    toggleTv: () => play((state) => ({ state: toggleTv(state), steps: [] })),
  }
}
