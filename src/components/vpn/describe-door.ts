import { mismatchOf, type DoorState, type Ending, type Mismatch } from "@/engines/vpn/door"

type DoorStatus =
  | "arrived"
  | "wrongKey"
  | "opened"
  | "delivered-http"
  | "delivered-https"
  | `${Extract<Ending, "blocked" | "intruder">}-${Mismatch}`
  | Extract<Ending, "unknown" | "wasted">

/** What the reader has to decide, or what came of the decision. The lesson has a text for each answer. */
export function describeDoor({ packet, opened, tried, ending, passed }: DoorState): DoorStatus {
  if (ending === "delivered") return passed === "http" ? "delivered-http" : "delivered-https"
  if (ending === "blocked" || ending === "intruder") {
    // Neither ending happens without something out of the agreement.
    return `${ending}-${(opened && mismatchOf(packet, opened)) ?? "source"}`
  }
  if (ending) return ending
  if (opened) return "opened"
  return tried.length > 0 ? "wrongKey" : "arrived"
}
