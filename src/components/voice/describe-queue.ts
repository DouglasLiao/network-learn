import { LINK_RATES, QUEUE_LIMITS } from "@/constants/voice"
import type { QueueSettings, QueueSummary } from "@/engines/voice/queue"

export const rateName = (wanted: QueueSettings["rate"]) => LINK_RATES.find(({ rate }) => rate === wanted)?.label ?? ""

const FULL = { single: "full", halves: "halfTooSmall", priority: "noRoom" } as const

/** What a finished run teaches. */
export function describeQueue({ discipline }: QueueSettings, { wait, variation, lost }: QueueSummary) {
  if (lost >= QUEUE_LIMITS.lost) return FULL[discipline]
  if (discipline === "single") return variation >= QUEUE_LIMITS.variation ? "behind" : "fastLink"
  return wait > QUEUE_LIMITS.wait ? "firstButWaiting" : "goesAhead"
}
