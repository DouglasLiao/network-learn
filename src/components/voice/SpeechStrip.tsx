import { FATES } from "@/constants/voice"
import type { VoicePacket } from "@/engines/voice/playout"
import { cssColor } from "@/lib/colors"

type SpeechStripProps = { packets: readonly VoicePacket[], now: number }

/** The speech as it was heard: a tall bar for each piece that sounded, a low one for each silence. */
export default function SpeechStrip({ packets, now }: SpeechStripProps) {
  return (
    <div className="flex h-8 items-end gap-px" aria-hidden="true">
      {packets.map(({ index, plays, fate }) => {
        const sounded = fate === "heard" || fate === "recovered"
        return (
          <span
            key={index}
            className={`flex-1 ${now >= plays ? (sounded ? "h-full" : "h-1/4") : "h-px bg-ink/25"}`}
            style={now >= plays ? { backgroundColor: cssColor(FATES[fate].color) } : undefined}
          />
        )
      })}
    </div>
  )
}
