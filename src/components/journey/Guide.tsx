import { useTranslations } from "next-intl"
import { CircleHelp, X } from "lucide-react"

import { GUIDE } from "@/content/guide"
import type { JourneyId } from "@/content/journeys"

/** One per journey, because the page of another one may still be in the document, hidden. */
const guideId = (journey: JourneyId) => `guia-${journey}`

/** Opens the guide. The browser does the work, so it responds even before hydration. */
export function GuideButton({ journey }: { journey: JourneyId }) {
  const t = useTranslations("common.guide")
  return (
    <button
      type="button"
      popoverTarget={guideId(journey)}
      aria-label={t("title")}
      title={t("title")}
      className="button size-10 shrink-0 p-0"
    >
      <CircleHelp aria-hidden="true" className="size-5" />
    </button>
  )
}

/** Explains the page. A native popover: Escape or a click outside closes it, and focus goes back to the button. */
export default function Guide({ journey }: { journey: JourneyId }) {
  const t = useTranslations("common.guide")
  const id = guideId(journey)

  return (
    <div id={id} popover="auto" role="dialog" aria-labelledby={`${id}-titulo`} className="guide">
      <div className="flex items-start justify-between gap-4">
        <h2 id={`${id}-titulo`} className="font-display text-3xl leading-tight font-bold">
          {t("title")}
        </h2>
        <button
          type="button"
          popoverTarget={id}
          popoverTargetAction="hide"
          aria-label={t("close")}
          className="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      <ul className="mt-5 space-y-4">
        {GUIDE.map(({ id: topic, icon: Icon }) => (
          <li key={topic} className="flex gap-3">
            <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-packet" />
            <div>
              <h3 className="font-display text-xl leading-snug font-semibold">{t(`topics.${topic}.title`)}</h3>
              <p className="text-ink-soft">{t(`topics.${topic}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
