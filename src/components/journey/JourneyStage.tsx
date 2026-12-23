"use client"

import { useMemo } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Check, House } from "lucide-react"

import { journeyById, type JourneyId } from "@/content/journeys"
import { useActiveStop } from "@/hooks/useActiveStop"
import { useCompletedMissions } from "@/hooks/useCompletedMissions"
import { useSettledScroll } from "@/hooks/useSettledScroll"
import { cssColor } from "@/lib/colors"
import { isLessonComplete } from "@/lib/progress"

import SceneBoundary from "./SceneBoundary"

const NetworkScene = dynamic(() => import("@/scenes/journey/NetworkScene"), { ssr: false })

/** Fixed 3D backdrop plus lesson navigation. Both show the current stop, whether it was clicked or scrolled to. */
export default function JourneyStage({ id: journeyId }: { id: JourneyId }) {
  const { stops } = journeyById(journeyId)
  const stopIds = useMemo(() => stops.map(({ id }) => id), [stops])
  const activeIndex = useActiveStop(stopIds)
  useSettledScroll(stopIds)
  const completed = useCompletedMissions()
  const lessons = stops.filter(({ explore }) => explore)
  const completedLessons = lessons.filter((lesson) => isLessonComplete(lesson, completed)).length

  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <SceneBoundary>
          <NetworkScene stop={stops[activeIndex]} />
        </SceneBoundary>
      </div>

      <nav
        aria-label="Lições"
        className="fixed z-20 max-lg:inset-x-0 max-lg:top-0 lg:top-1/2 lg:right-5 lg:-translate-y-1/2"
      >
        <ol className="flex max-lg:gap-1 max-lg:px-4 max-lg:pt-3 lg:flex-col lg:gap-1.5">
          {stops.map((stop, i) => {
            const { id, name, color } = stop
            return (
              <li key={id} className={i === 0 ? undefined : "max-lg:flex-1"}>
                <Link
                  href={`#${id}`}
                  aria-current={activeIndex === i ? "step" : undefined}
                  style={{ "--layer": cssColor(color) } as React.CSSProperties}
                  className={`lesson-link ${i === 0 ? "lesson-link-home" : ""}`}
                >
                  {i === 0 && <House aria-hidden="true" className="size-4 lg:hidden" />}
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
    </>
  )
}
