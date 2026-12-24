import { useTranslations } from "next-intl"
import { Pause, Play } from "lucide-react"

/** Pauses or resumes a simulation. */
export default function PlayButton({ playing, onToggle }: { playing: boolean, onToggle: () => void }) {
  const t = useTranslations("common.lesson")
  const Icon = playing ? Pause : Play
  return (
    <button type="button" className="button" onClick={onToggle}>
      <Icon aria-hidden="true" className="size-4" />
      {t(playing ? "pause" : "resume")}
    </button>
  )
}
