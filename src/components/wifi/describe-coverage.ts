import type { Reading } from "@/engines/wifi/coverage"

/** Which message says what the notebook gets where it is, and which one says why. */
export function describeCoverage({ modulation, impact }: Reading) {
  if (modulation) return { title: "title", detail: impact } as const
  return { title: "titleOff", detail: impact === "noise" ? "drowned" : "weak" } as const
}
