"use client"

import { useMemo } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { Check, House } from "lucide-react"

import LanguageSwitch from "@/components/LanguageSwitch"
import { journeyById, type JourneyId } from "@/content/journeys"
import { useActiveStop } from "@/hooks/useActiveStop"
import { useCompletedMissions } from "@/hooks/useCompletedMissions"
import { useSettledScroll } from "@/hooks/useSettledScroll"
import { useShownStop } from "@/hooks/useShownStop"
import { cssColor } from "@/lib/colors"
import { isLessonComplete } from "@/lib/progress"

import AnimationToggle from "./AnimationToggle"
import StopArrows from "./StopArrows"

/** Navigation between the stops. It and the scene show the current one, whether it was clicked or scrolled to. */
export default function JourneyMenu({ id: journeyId }: { id: JourneyId }) {
  const t = useTranslations("common")
  const { stops, href } = journeyById(journeyId)
  const stopIds = useMemo(() => stops.map(({ id }) => id), [stops])
  const activeIndex = useActiveStop(stopIds)
  useSettledScroll(stopIds)
  useShownStop(stops[activeIndex])
  const completed = useCompletedMissions()
  const lessons = stops.filter(({ explore }) => explore)
  const completedLessons = lessons.filter((lesson) => isLessonComplete(lesson, completed)).length

  return (
    <>
      <nav
        aria-label={t("journey.lessons")}
        className="fixed z-20 max-lg:inset-x-0 max-lg:top-0 lg:top-1/2 lg:right-5 lg:-translate-y-1/2"
      >
        <ol className="flex max-lg:items-center max-lg:gap-1 max-lg:pr-28 max-lg:pl-4 max-lg:pt-3 lg:flex-col lg:gap-1.5">
          {stops.map((stop, i) => {
            const { id, layer, color } = stop
            return (
              <li key={id} className={i === 0 ? "lesson-home" : "max-lg:flex-1"}>
                <Link
                  href={`#${id}`}
                  aria-current={activeIndex === i ? "step" : undefined}
                  style={{ "--layer": cssColor(color) } as React.CSSProperties}
                  className={"lesson-link"}
                >
                  {i === 0 && <House aria-hidden="true" className="size-5 lg:hidden" />}
                  <span className="max-lg:sr-only">{t(`layers.${layer}`)}</span>
                  {isLessonComplete(stop, completed) && (
                    <>
                      <Check aria-hidden="true" className="ml-1.5 inline size-4 max-lg:hidden" strokeWidth={3} />
                      <span className="sr-only">{` ${t("journey.completed")}`}</span>
                    </>
                  )}
                </Link>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 text-right text-sm text-ink-muted max-lg:hidden">{t("journey.progress", { done: completedLessons, total: lessons.length })}</p>
      </nav>
      <LanguageSwitch
        path={activeIndex === 0 ? href : `${href}#${stopIds[activeIndex]}`}
        className="fixed top-3 right-3 z-20 lg:top-5 lg:right-5"
      />
      {/* Beside the languages on a wide screen, and beside the arrows on a narrow one. */}
      <AnimationToggle className="fixed z-20 max-lg:bottom-3 max-lg:left-29 max-lg:size-11 lg:top-5 lg:right-27 lg:size-10" />
      <StopArrows ids={stopIds} active={activeIndex} />
    </>
  )
}
