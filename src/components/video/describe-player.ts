import { LEVELS } from "@/constants/video"
import type { PlayerSnapshot } from "@/hooks/usePlayer"

function statusOf({ phase, time, network, stalls, stored, abandoned, discarded }: PlayerSnapshot, rate: number | undefined) {
  if (time === 0) return "ready"
  if (phase === "ended") return stalls === 0 ? "smooth" : "interrupted"
  // The network or the quality may have changed since the video stopped.
  if (phase === "stalled") return rate !== undefined && rate > network ? "tooHeavy" : "empty"
  if (phase === "starting") return discarded > 0 ? "skipped" : "filling"
  if (abandoned > 0 && stored < 8) return "abandoned"
  return rate === undefined ? "full" : "downloading"
}

/** What is going on with the player, for whoever watches, and the quality of the part on its way. */
export function describePlayer(snapshot: PlayerSnapshot) {
  const loading = snapshot.parts.find(({ state }) => state === "loading")
  const level = loading && LEVELS[loading.level]
  return { status: statusOf(snapshot, level?.rate), level } as const
}
