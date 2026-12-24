import { DELAY_LIMITS } from "@/constants/voice"
import type { summarize, VoiceSettings } from "@/engines/voice/playout"

/** What a finished run teaches. */
export function describeRun({ mode }: VoiceSettings, { delay, rating, count }: ReturnType<typeof summarize>) {
  const [late, lost] = [count("late"), count("lost")]
  if (rating === "good") return late + lost === 0 ? "flawless" : "good"
  if (delay > DELAY_LIMITS.good && late <= lost) return "heavy"
  if (mode === "resend") return "stuck"
  if (late > lost) return "late"
  return mode === "copy" ? "copyLost" : "lost"
}
