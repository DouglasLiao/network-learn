import type { CutZone } from "@/constants/email"
import { isDelivered, type RelayState } from "@/engines/email/relay"
import type { StepValues } from "@/engines/email/step"

type RelayStatusId = CutZone | "repeated" | "onceAfterCut" | "once" | "ready" | "oneMore" | "halfway"

/** Where things stand while no line is on its way. */
export function describeRelay(relay: RelayState): { id: RelayStatusId, values?: StepValues } {
  const { broken, copies, connections } = relay
  if (isDelivered(relay)) {
    if (copies.inbox > 1) return { id: "repeated", values: { count: copies.inbox } }
    return broken ? { id: "onceAfterCut" } : { id: "once", values: { connections } }
  }
  if (broken) return { id: broken.zone }
  if (connections === 0) return { id: "ready" }
  return { id: copies.ana > 0 ? "oneMore" : "halfway" }
}
