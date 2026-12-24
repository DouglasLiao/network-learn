import type { ProtectionId } from "@/constants/wifi"
import type { TwinOutcome, TwinSettings } from "@/engines/wifi/wiretap"
import type { Choice } from "@/hooks/useTwin"

type RecordingFacts = { protection: ProtectionId, leaked: boolean, opened: boolean }

/** What came of a recording, once it is over. */
export function describeRecording({ protection, leaked, opened }: RecordingFacts) {
  if (protection === "open") return "open"
  if (!leaked) return "closed"
  if (opened) return "opened"
  return protection === "wpa3" ? "late" : "missing"
}

/** How a visit through the false network ended. */
export function describeTwin({ protection, site }: TwinSettings, outcome: TwinOutcome, choice: Choice) {
  if (outcome === "refused") return "refused"
  if (outcome === "warned") return choice ?? "warned"
  if (site === "http") return "clubRead"
  return protection === "open" ? "nameOnlyOpen" : "nameOnly"
}
