"use client"

import { useTranslations } from "next-intl"
import { Check } from "lucide-react"

import type { Mission } from "@/content/lessons"
import { useCompletedMissions } from "@/hooks/useCompletedMissions"

export default function Missions({ missions }: { missions: readonly Mission[] }) {
  const t = useTranslations("common.lesson")
  const completed = useCompletedMissions()
  const done = missions.filter(({ id }) => completed.has(id)).length
  const next = missions.find(({ id }) => !completed.has(id))
  return (
    <>
      <h2 className="font-display text-lg font-semibold">{t("missionsDone", { done, total: missions.length })}</h2>
      <ol className="mt-2 space-y-1.5 text-sm">
        {missions.map(({ id, goal, hint }) => {
          const isDone = completed.has(id)
          return (
            <li key={id} className="flex gap-2">
              <span
                className={`mt-0.5 flex size-4 shrink-0 items-center justify-center border-2 ${
                  isDone ? "border-done bg-done text-night" : "border-ink-muted"
                }`}
              >
                {isDone && <Check aria-hidden="true" className="size-3" strokeWidth={4} />}
              </span>
              <span>
                {goal}
                {isDone && <span className="sr-only">{` ${t("completed")}`}</span>}
                {id === next?.id && <span className="block text-xs text-ink-muted">{hint}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </>
  )
}
