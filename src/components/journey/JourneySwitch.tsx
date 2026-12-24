import { useTranslations } from "next-intl"

import LocaleLink from "@/components/LocaleLink"
import { JOURNEYS, type JourneyId } from "@/content/journeys"

/** Chooses which packet to follow. Links, since each journey has its own address. */
export default function JourneySwitch({ current }: { current: JourneyId }) {
  const t = useTranslations("common")
  return (
    <nav aria-label={t("journey.journeys")} className="mt-5">
      {/* The card has to fit in low screens, where the buttons speak for themselves. */}
      <p className="mb-2 text-sm text-ink-muted [@media(max-height:44rem)]:hidden">{t("journey.choose")}</p>
      <ul className="grid grid-cols-4 gap-1.5">
        {JOURNEYS.map(({ id, href }) => (
          <li key={id}>
            <LocaleLink href={href} aria-current={id === current ? "page" : undefined} className="button mode-button w-full px-0">
              {t(`journeys.${id}.name`)}
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
