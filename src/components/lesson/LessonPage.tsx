import type { CSSProperties, ReactNode } from "react"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations } from "next-intl/server"
import { ArrowLeft, ArrowRight } from "lucide-react"

import LanguageSwitch from "@/components/LanguageSwitch"
import LocaleLink from "@/components/LocaleLink"
import { journeyOf } from "@/content/journeys"
import type { Mission, StopId } from "@/content/lessons"
import type { LessonTheme, SiteMessages } from "@/i18n/messages"
import { cssColor } from "@/lib/colors"

import LayerMenu from "./LayerMenu"
import SpeedProvider from "./SpeedProvider"

type LessonPageProps = {
  id: StopId
  /** Messages of the lesson, of which only the ones of the lab go to the browser. */
  theme?: LessonTheme
  children: (missions: readonly Mission[]) => ReactNode
}

/** Full-screen lesson: title bar with the way back, then the lab. */
export default async function LessonPage({ id, theme, children }: LessonPageProps) {
  const t = await getTranslations("common")
  const texts = await getTranslations("stops")
  const messages = await getMessages()
  const journey = journeyOf(id)
  // The start is a stop too, so the position in the list is the number of the lesson.
  const index = journey.stops.findIndex((stop) => stop.id === id)
  const { layer, color, explore } = journey.stops[index]
  const next = journey.stops[index + 1]
  // The types do not know which missions belong to a stop. A missing text would break the build.
  const textOf = (key: string) => texts(`${id}.${key}` as "aplicacao.tagline")
  const missions = (explore?.missions ?? []).map((mission) => ({
    id: mission,
    goal: textOf(`missions.${mission}.goal`),
    hint: textOf(`missions.${mission}.hint`),
  }))
  // The lessons of a journey may also have texts in common, as in `ping-shared`.
  const shared = `${theme?.split("-")[0]}-shared` as LessonTheme
  const themes = theme ? [theme, shared].filter((name) => name in messages) : []
  const sent = { common: messages.common, ...Object.fromEntries(themes.map((name) => [name, { lab: messages[name].lab }])) }

  return (
    <main className="flex min-h-svh flex-col lg:h-svh" style={{ "--ground": cssColor(journey.ground) } as CSSProperties}>
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3">
        <LocaleLink href={`${journey.href}#${id}`} className="button">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t("lesson.back")}
        </LocaleLink>
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold">
          <span className="flex size-9 items-center justify-center border-2 border-current text-xl" style={{ color: cssColor(color) }}>
            {index}
          </span>
          {t(`layers.${layer}`)}
        </h1>
        <p className="text-ink-soft max-lg:hidden">{textOf("tagline")}</p>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <LayerMenu journey={journey.id} layer={layer} />
          {next?.explore && (
            <LocaleLink href={next.explore.href} className="button">
              <span className="sr-only">{`${t("lesson.nextLesson")} `}</span>
              <span className="max-sm:sr-only">{t(`layers.${next.layer}`)}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </LocaleLink>
          )}
          <LanguageSwitch path={explore?.href ?? journey.href} />
        </div>
      </header>
      <NextIntlClientProvider messages={sent as unknown as SiteMessages}>
        <SpeedProvider>{children(missions)}</SpeedProvider>
      </NextIntlClientProvider>
    </main>
  )
}
