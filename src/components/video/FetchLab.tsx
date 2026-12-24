"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Download } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  DISTANCES,
  FETCH_MODES,
  FETCH_TIME,
  LINK_RATE,
  PART_SIZES,
  PHASE_COLORS,
  USE_LIMITS,
  type DistanceId,
  type PartSize,
  type PhaseKind,
} from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { phaseAt } from "@/engines/video/fetching"
import { useDecimal } from "@/hooks/useDecimal"
import { useFetching } from "@/hooks/useFetching"
import { completeMission } from "@/lib/progress"

import { describeFetch } from "./describe-fetch"
import RateChart from "./RateChart"
import RunTable from "./RunTable"

const FetchStage = dynamic(() => import("@/scenes/lessons/FetchStage"), { ssr: false })

const PHASE_KINDS: readonly PhaseKind[] = ["open", "ask", "send"]

export default function FetchLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("video-fetch.lab")
  const shared = useTranslations("video-shared.lab")
  const common = useTranslations("common.lesson")
  const decimal = useDecimal()
  const { settings, clock, now, phase, fetching, runs, start, configure } = useFetching()
  const { mode, distance, part } = settings
  const running = phase === "running"
  const finished = phase === "finished"

  useEffect(() => {
    if (runs.some(({ used }) => used < USE_LIMITS.waste)) completeMission("video-desperdicio")
    if (runs.some(({ used, distance }) => distance === "far" && used >= USE_LIMITS.good)) completeMission("video-longe")
    const halved = runs.some((slow) =>
      runs.some((fast) => slow.mode === fast.mode && slow.part === fast.part && fast.total <= slow.total / 2),
    )
    if (halved) completeMission("video-perto")
  }, [runs])

  const labels = [
    { id: "tv", text: shared("tv"), settled: true },
    ...DISTANCES.map(({ id, roundTrip }) => ({
      id,
      text: t("place", { distance: t(`shortDistances.${id}`), milliseconds: Math.round(roundTrip * 1000) }),
      settled: id === distance,
    })),
  ]
  const kind = running ? phaseAt(fetching, now)?.kind : undefined
  const legend = PHASE_KINDS.map((id) => ({ color: PHASE_COLORS[id], label: t(`phases.${id}.title`) }))
  const status = finished ? describeFetch(settings, fetching) : "ready"
  const text = kind ? (`phases.${kind}` as const) : (`status.${status}` as const)
  const values = { seconds: FETCH_TIME, rate: LINK_RATE, idle: decimal(fetching.idle) }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <RateChart fetching={fetching} now={now} />
          <RunTable runs={runs} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => (
          <FetchStage
            labels={labels}
            distance={distance}
            fetching={fetching}
            clock={clock}
            running={running}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A download keeps the settings that it started with. */}
        <fieldset disabled={running} className="contents">
          <ModeSwitch
            label={t("requests")}
            options={FETCH_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
            value={mode}
            onChange={(id) => configure({ mode: id })}
          />
          <label className="control">
            <span>{shared("server")}</span>
            <select value={distance} onChange={({ target }) => configure({ distance: target.value as DistanceId })}>
              {DISTANCES.map(({ id }) => (
                <option key={id} value={id}>
                  {t(`distances.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("partsOf")}</span>
            <select value={part} onChange={({ target }) => configure({ part: Number(target.value) as PartSize })}>
              {PART_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} s
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={running} onClick={start}>
          <Download aria-hidden="true" className="size-4" />
          {t("start")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("download")}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{t(`${text}.title`)}</h2>
            <p className="text-sm text-ink-soft">{t(`${text}.detail`, values)}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label={t("time")} value={`${decimal(now)} s`} />
            <Figure label={t("use")} value={finished ? `${Math.round(fetching.used)}%` : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
