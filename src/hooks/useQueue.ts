import { useMemo } from "react"

import { QUEUE_RATE, QUEUE_START } from "@/constants/voice"
import {
  endOfQueue,
  simulateQueue,
  summarizeQueue,
  type QueuedPacket,
  type QueueSettings,
} from "@/engines/voice/queue"

import { useVoiceRun } from "./useVoiceRun"

const RUN = { start: QUEUE_START, simulate: simulateQueue, endOf: endOfQueue, rate: QUEUE_RATE }

/** Two seconds at the way out of a router, with a call and a download that want the same link. */
export function useQueue() {
  const { result: packets, ...run } = useVoiceRun<QueueSettings, readonly QueuedPacket[]>(RUN)
  return { ...run, packets, summary: useMemo(() => summarizeQueue(packets), [packets]) }
}
