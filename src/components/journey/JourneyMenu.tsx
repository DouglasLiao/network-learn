"use client"

import { useMemo } from "react"
import Link from "next/link"
import { Check, House } from "lucide-react"

import { journeyById, type JourneyId } from "@/content/journeys"
import { useActiveStop } from "@/hooks/useActiveStop"
import { useCompletedMissions } from "@/hooks/useCompletedMissions"
import { useSettledScroll } from "@/hooks/useSettledScroll"
import { useShownStop } from "@/hooks/useShownStop"
import { cssColor } from "@/lib/colors"
import { isLessonComplete } from "@/lib/progress"

import StopArrows from "./StopArrows"

/** Navigation between the stops. It and the scene show the current one, whether it was clicked or scrolled to. */
export default function JourneyMenu({ id: journeyId }: { id: JourneyId }) {
  const { stops } = journeyById(journeyId)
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
        aria-label="Lições"
        className="fixed z-20 max-lg:inset-x-0 max-lg:top-0 lg:top-1/2 lg:right-5 lg:-translate-y-1/2"
      >
        <ol className="flex max-lg:items-center max-lg:gap-1 max-lg:px-4 max-lg:pt-3 lg:flex-col lg:gap-1.5">
          {stops.map((stop, i) => {
            const { id, name, color } = stop
            return (
              <li key={id} className={i === 0 ? "lesson-home" : "max-lg:flex-1"}>
                <Link
                  href={`#${id}`}
                  aria-current={activeIndex === i ? "step" : undefined}
                  style={{ "--layer": cssColor(color) } as React.CSSProperties}
                  className={"lesson-link"}
                >
                  {i === 0 && <House aria-hidden="true" className="size-5 lg:hidden" />}
                  <span className="max-lg:sr-only">{name}</span>
                  {isLessonComplete(stop, completed) && (
                    <>
                      <Check aria-hidden="true" className="ml-1.5 inline size-4 max-lg:hidden" strokeWidth={3} />
                      <span className="sr-only"> (concluída)</span>
                    </>
                  )}
                </Link>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 text-right text-sm text-ink-muted max-lg:hidden">{`${completedLessons} de ${lessons.length} concluídas`}</p>
      </nav>
      <StopArrows ids={stopIds} active={activeIndex} />
    </>
  )
}
