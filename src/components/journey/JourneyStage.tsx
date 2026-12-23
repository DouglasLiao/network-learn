"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Check, House } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { LESSONS, STOPS } from "@/content/lessons"
import { useCompletedMissions } from "@/hooks/useCompletedMissions"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { cssColor } from "@/lib/colors"
import { isLessonComplete } from "@/lib/progress"
import type { Journey } from "@/scenes/journey/journey"

import { GuideButton } from "./Guide"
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
    // even when they have different heights. Each one is worked out from the scroll itself, because
    // trigger.progress may still be the previous one when the page jumps to the top.
    const sync = ({ scroll }: ScrollTrigger) => {
      const target = triggers.reduce((sum, { start, end }) => sum + gsap.utils.clamp(0, 1, (scroll() - start) / (end - start)), 0)
      journeyRef.current.target = target
      setActiveIndex(Math.min(STOPS.length - 1, Math.floor(target)))
    }
    const triggers = STOPS.map(({ id }) =>
      ScrollTrigger.create({ trigger: `#${id}`, start: "top center", end: "bottom center" }),
    )
    const update = ScrollTrigger.create({ start: 0, end: "max", onUpdate: sync, onRefresh: sync })

    sync(update)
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

      <div className="fixed z-20 max-lg:inset-x-0 max-lg:top-0 max-lg:flex max-lg:gap-2 max-lg:px-4 max-lg:pt-3 lg:top-1/2 lg:right-5 lg:-translate-y-1/2">
        <nav aria-label="Lições" className="max-lg:flex-1">
          <ol className="flex max-lg:gap-1 lg:flex-col lg:gap-1.5">
            {STOPS.map((stop, i) => {
              const { id, name, color } = stop
              return (
                <li key={id} className={i === 0 ? undefined : "max-lg:flex-1"}>
                  <a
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
                  </a>
                </li>
              )
            })}
          </ol>
          <p className="mt-2 text-right text-sm text-ink-muted max-lg:hidden">{`${completedLessons} de ${LESSONS.length} concluídas`}</p>
        </nav>
        <GuideButton compact className="not-hover:bg-panel max-lg:size-7 max-lg:p-0 lg:mt-3 lg:w-full" />
      </div>
    </>
  )
}
