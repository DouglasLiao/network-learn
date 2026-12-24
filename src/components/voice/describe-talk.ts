import { TALK_GOALS } from "@/constants/voice"
import type { Talk, TalkSettings } from "@/engines/voice/talk"

/** Percent of late pieces from which being late is what matters most. */
const MANY_LATE = 10
/** Deviations of margin under which the margin itself is to blame. */
const SMALL_MARGIN = 3

/** What a finished call teaches. */
export function describeTalk({ waitMode, margin, weather, conceal }: TalkSettings, { share, delay }: Talk) {
  if (share.late >= MANY_LATE) {
    if (waitMode === "fixed") return "tooShort"
    return margin < SMALL_MARGIN ? "noMargin" : "slowToReact"
  }
  if (share.lost >= TALK_GOALS.exposed) return conceal ? "exposed" : "missing"
  if (delay > TALK_GOALS.delay) return waitMode === "fixed" ? "dragged" : "tooLong"
  if (waitMode === "adaptive" && weather !== "calm") return "followed"
  return share.hidden > 0 ? "disguised" : "good"
}
