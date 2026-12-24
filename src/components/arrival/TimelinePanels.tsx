"use client"

import { useTranslations } from "next-intl"
import { Play, RotateCcw } from "lucide-react"
import { useRef } from "react"

import Figure from "@/components/lesson/Figure"
import { FIRST_VISIT, ROUND_TRIP_RANGE, SHUFFLED_STEPS, STEP_IDS, STEPS } from "@/constants/page-load"
import { loadPage, type Conditions } from "@/engines/arrival/page-load"
import { TAGS } from "@/content/rich"
import type { PageLoad } from "@/hooks/usePageLoad"
import { completeMission } from "@/lib/progress"

const FIRST_TOTAL = loadPage(FIRST_VISIT).total

const SHORTCUTS = ["joined", "resolved", "connected"] as const satisfies readonly (keyof Conditions)[]

export function TimelineControls({ load }: { load: PageLoad }) {
  const t = useTranslations("arrival.lab.timeline")
  const common = useTranslations("common.lesson")
  const { complete, replay, restart } = load

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        className="button button-primary"
        aria-disabled={!complete}
        onClick={() => complete && replay()}
      >
        <Play aria-hidden="true" className="size-4" />
        {t("play")}
      </button>
      <button type="button" className="button" onClick={restart}>
        <RotateCcw aria-hidden="true" className="size-4" />
        {common("restart")}
      </button>
    </div>
  )
}

/** What can be different in the next visit. */
function ConditionControls({ load: { conditions, change } }: { load: PageLoad }) {
  const t = useTranslations("arrival.lab.timeline")
  const update = (next: Partial<Conditions>) => {
    if (change(next) <= FIRST_TOTAL / 2) completeMission("destino-metade")
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <label className="control">
        <span>{t.rich("roundTrip", { ...TAGS, value: conditions.roundTrip })}</span>
        <input
          type="range"
          {...ROUND_TRIP_RANGE}
          value={conditions.roundTrip}
          onChange={({ target }) => update({ roundTrip: target.valueAsNumber })}
        />
      </label>
      {SHORTCUTS.map((id) => (
        <label key={id} className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-packet"
            checked={conditions[id]}
            onChange={({ target }) => update({ [id]: target.checked })}
          />
          {t(`shortcuts.${id}`)}
        </label>
      ))}
    </div>
  )
}

/** The pieces that are not in their place yet, or what is happening once they all are. */
export function TimelineSteps({ load }: { load: PageLoad }) {
  const t = useTranslations("arrival.lab.timeline")
  const { placed, mistake, complete, current, place, total } = load
  const statusRef = useRef<HTMLDivElement>(null)
  const done = STEP_IDS.slice(0, placed)
  const last = done.at(-1)
  const title = current
    ? `${STEPS[current.step].name}: ${t(`messages.${current.text}`)}`
    : mistake && mistake !== "dhcp"
      ? t("status.notYet", { step: STEPS[mistake].name })
      : complete
        ? t("status.complete")
        : t("status.build")
  const detail = current
    ? t("status.inside", { stack: STEPS[current.step].stack })
    : mistake && mistake !== "dhcp"
      ? t(`needs.${mistake}`)
      : complete
        ? t("status.completeDetail", { total })
        : last
          ? t("status.placed", { step: STEPS[last].name })
          : t("status.start")

  return (
    <>
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="mb-3 min-h-12">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <p className="text-sm text-ink-soft">{detail}</p>
      </div>
      {complete ? (
        <ConditionControls load={load} />
      ) : (
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {SHUFFLED_STEPS.map((id) => {
            const position = done.indexOf(id)
            const inPlace = position >= 0
            return (
              <li key={id}>
                <button
                  type="button"
                  className="button w-full justify-start aria-disabled:opacity-60"
                  aria-disabled={inPlace}
                  onClick={() => {
                    if (inPlace || !place(id) || placed + 1 < STEP_IDS.length) return
                    completeMission("destino-ordem")
                    // The pieces go away with the last one, and the keyboard needs somewhere to be.
                    statusRef.current?.focus()
                  }}
                >
                  <span className="text-left">
                    {inPlace ? `${position + 1}. ${STEPS[id].name}` : STEPS[id].name}
                    <span className="block text-xs font-normal">{t(`does.${id}`)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

/** One bar per step, on the same scale of time as the first visit, so that what was saved shows. */
export function TimelineChart({ load }: { load: PageLoad }) {
  const t = useTranslations("arrival.lab")
  const { steps, total, placed, current } = load
  const scale = Math.max(FIRST_TOTAL, total)
  const shown = steps.slice(0, placed)
  const slowest = shown.reduce((most, { duration }) => Math.max(most, duration), 0)
  const elapsed = shown.reduce((sum, { duration }) => sum + duration, 0)

  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label={t("timeline.chart.total")} value={String(elapsed)} />
        <Figure label={t("timeline.chart.firstVisit")} value={String(FIRST_TOTAL)} />
        <Figure
          label={t("steps")}
          value={t("ofTotal", { done: shown.filter(({ skipped }) => !skipped).length, total: STEP_IDS.length })}
        />
      </dl>
      <h2 className="mb-2 font-display text-lg font-semibold">{t("timeline.chart.title")}</h2>
      <ol className="space-y-1 text-sm">
        {STEP_IDS.map((id, i) => {
          const step = shown[i]
          return (
            <li key={id} className="grid h-6 grid-cols-[3.25rem_minmax(0,1fr)_4.25rem] items-center gap-2">
              <span className={current?.step === id ? "font-semibold text-packet" : ""}>{step ? STEPS[id].name : "?"}</span>
              <span aria-hidden="true" className="relative h-3 bg-night">
                {step && !step.skipped && (
                  <span
                    className={`absolute inset-y-0 min-w-0.5 rounded-r-sm ${current?.step === id ? "bg-packet" : "bg-chart-teal"}`}
                    style={{ left: `${(step.start / scale) * 100}%`, width: `${(step.duration / scale) * 100}%` }}
                  />
                )}
              </span>
              <span className={`text-right tabular-nums ${step?.duration === slowest ? "font-semibold" : "text-ink-soft"}`}>
                {!step ? "" : step.skipped ? t("timeline.chart.skipped") : `${step.duration} ms`}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 text-xs text-ink-soft">
        {t(`timeline.chart.${placed === 0 ? "empty" : "slowest"}`)}
      </p>
    </>
  )
}
