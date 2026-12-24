import type { PathState } from "@/engines/voice/traversal"

/** Where things stand between two packets. */
export function describePath({ told, offer, network, spoke, reached }: PathState) {
  if (!told) return "before"
  if (reached.ana && reached.beto) return offer === "relay" ? "relayed" : "direct"
  if (reached.ana) return offer === "own" ? "oneSided" : "betoHears"
  if (reached.beto) return "youHear"
  if (!spoke.ana && !spoke.beto) return "exchanged"
  if (offer === "own") return "nobody"
  return network === "strict" && spoke.ana && spoke.beto ? "stunFailed" : "blocked"
}
