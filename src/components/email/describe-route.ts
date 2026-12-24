import { EXCHANGERS, type ExchangerId } from "@/constants/email"
import type { RouteState } from "@/engines/email/exchangers"
import type { StepValues } from "@/engines/email/step"

type RouteStatusId = "keptWithMx" | "keptWithoutMx" | "site" | "fallback" | "drawn" | "first" | "noMx" | "tied" | "ready"

/** Where things stand between two rounds. `sent` says whether a round has just ended. */
export function describeRoute(
  { published, preference, queue, delivered }: RouteState,
  sent: boolean,
): { id: RouteStatusId, values?: StepValues } {
  if (queue > 0) return { id: published ? "keptWithMx" : "keptWithoutMx" }
  const last = delivered.at(-1)
  if (sent && last) {
    if (last.host === "site") return { id: "site" }
    return { id: last.fallback ? "fallback" : last.drawn ? "drawn" : "first", values: { host: EXCHANGERS[last.host].short } }
  }
  if (!published) return { id: "noMx" }
  return { id: preference.main === preference.backup ? "tied" : "ready" }
}

export const receivedBy = ({ delivered }: RouteState, id: ExchangerId) => delivered.filter(({ host }) => host === id).length
