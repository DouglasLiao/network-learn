"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Check } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { LESSONS, STOPS } from "@/content/lessons"
import { useCompletedMissions } from "@/hooks/useCompletedMissions"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { cssColor } from "@/lib/colors"
import { isLessonComplete } from "@/lib/progress"
import type { Journey } from "@/scenes/journey/journey"

import SceneBoundary from "./SceneBoundary"

const NetworkScene = dynamic(() => import("@/scenes/journey/NetworkScene"), { ssr: false })

/** Fixed 3D backdrop plus lesson navigation, both driven by the scroll of the page sections. */
export default function JourneyStage() {
  const reducedMotion = useReducedMotion()
  const journeyRef = useRef<Journey>({ target: 0, position: 0, reducedMotion: false })
  const [activeIndex, setActiveIndex] = useState(0)
  const completed = useCompletedMissions()
  const completedLessons = LESSONS.filter((lesson) => isLessonComplete(lesson, completed)).length

  useEffect(() => {
    journeyRef.current.reducedMotion = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    // Sections touch each other, so their progresses add up to the position in the journey,
    // even when they have different heights.
    const sync = () => {
      const target = triggers.reduce((sum, trigger) => sum + trigger.progress, 0)
      journeyRef.current.target = target
      setActiveIndex(Math.min(STOPS.length - 1, Math.floor(target)))
    }
    const triggers = STOPS.map(({ id }) =>
      ScrollTrigger.create({ trigger: `#${id}`, start: "top center", end: "bottom center" }),
    )
    const update = ScrollTrigger.create({ start: 0, end: "max", onUpdate: sync, onRefresh: sync })

    sync()
    // Opening a deep link should not replay the whole journey.
    journeyRef.current.position = journeyRef.current.target

    return () => [...triggers, update].forEach((trigger) => trigger.kill())
  }, [])

  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <SceneBoundary>
          <NetworkScene journeyRef={journeyRef} activeIndex={activeIndex} reducedMotion={reducedMotion} />
        </SceneBoundary>
      </div>

      <nav
        aria-label="Lições"
        className="fixed z-20 max-lg:inset-x-0 max-lg:top-0 lg:top-1/2 lg:right-5 lg:-translate-y-1/2"
      >
        <ol className="flex max-lg:gap-1 max-lg:px-4 max-lg:pt-3 lg:flex-col lg:gap-1.5">
          {LESSONS.map((lesson, i) => {
            const { id, name, color } = lesson
            const current = activeIndex === i + 1
            return (
              <li key={id} className="max-lg:flex-1">
                <a
                  href={`#${id}`}
                  aria-current={current ? "step" : undefined}
                  style={{ "--layer": cssColor(color) } as React.CSSProperties}
                  className="lesson-link"
                >
                  <span className="max-lg:sr-only">{name}</span>
                  {isLessonComplete(lesson, completed) && (
                    <>
                      <Check aria-hidden="true" className="ml-1.5 inline size-4 max-lg:hidden" strokeWidth={3} />
                      <span className="sr-only"> (concluída)</span>
                    </>
                  )}
                </a>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 text-right text-sm text-ink-muted max-lg:hidden">{`${completedLessons} de ${LESSONS.length} concluídas`}</p>
      </nav>
    </>
  )
}
