import type { CallState, CallStep } from "@/engines/voice/call"

/** Where things stand between two conversations. */
export function describeCall(call: CallState, said: readonly CallStep[]) {
  if (call.phase !== "idle") return call.phase
  if (call.failure) return call.failure
  const last = said.at(-1)
  if (!last) return "ready"
  return last.to === "beto" ? "moved" : "over"
}
