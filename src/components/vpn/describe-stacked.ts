import { STACK_RATIOS } from "@/constants/vpn"
import type { Run, RunRecord, StackSettings } from "@/engines/vpn/stacked"

/** How many times slower the tunnel over TCP was than the one over UDP. */
export const slowdownOf = ({ carrier }: StackSettings, { total }: Run, twin: RunRecord) =>
  carrier === "udp" ? twin.run.total / total : total / twin.run.total

/**
 * What a finished run teaches, against the same network with the other tunnel, if it was tried. The lesson has a text
 * for each answer.
 */
export function describeRun(settings: StackSettings, run: Run, twin: RunRecord | undefined) {
  const { carrier, loss, downloads } = settings
  if (!twin) return carrier === "udp" ? "firstUdp" : "firstTcp"
  const slowdown = slowdownOf(settings, run, twin)
  if (slowdown >= STACK_RATIOS.collapse) return "collapse"
  if (slowdown > STACK_RATIOS.tie) return "behind"
  if (loss === 0) return "tieNoLoss"
  return downloads === "1" ? "tieSingle" : "tieLucky"
}
