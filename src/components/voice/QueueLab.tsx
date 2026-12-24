"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Play, SkipForward } from "lucide-react"

import EventText from "@/components/lesson/EventText"
import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  CALL_COUNTS,
  DISCIPLINES,
  LINK_RATES,
  QUEUE_LEGEND,
  QUEUE_LIMITS,
  ROOM_RANGE,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import type { QueueSettings } from "@/engines/voice/queue"
import { useQueue } from "@/hooks/useQueue"
import { completeMission } from "@/lib/progress"

import { describeQueue, rateName } from "./describe-queue"
import QueueChart from "./QueueChart"

const QueueStage = dynamic(() => import("@/scenes/lessons/QueueStage"), { ssr: false })

export default function QueueLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("voice-queue.lab")
  const shared = useTranslations("voice-shared.lab")
  const common = useTranslations("common.lesson")
  const { settings, clock, now, phase, playing, finished, packets, summary, play, finish, configure } = useQueue()
  const { discipline, rate, calls, room } = settings
  const { mine, wait, variation, lost, download } = summary

  useEffect(() => {
    if (!finished) return
    if (discipline === "single" && variation >= QUEUE_LIMITS.variation) completeMission("voz-rede-variacao")
    if (discipline === "priority" && calls === 1 && wait > QUEUE_LIMITS.wait) completeMission("voz-rede-prioridade")
    if (discipline === "halves" && lost >= QUEUE_LIMITS.lost) completeMission("voz-rede-metade")
  }, [finished, discipline, calls, wait, variation, lost])

  const labels = [
    { id: "ana", text: t("stage.callers", { others: calls - 1 }), settled: true },
    { id: "download", text: t("stage.download"), settled: true },
    { id: "single", text: t("stage.single"), settled: true, visible: discipline === "single" },
    { id: "voice", text: t("stage.voice"), settled: true, visible: discipline !== "single" },
    { id: "data", text: t("stage.data"), settled: true, visible: discipline !== "single" },
    { id: "exit", text: t("stage.exit", { rate: rateName(rate) }), settled: true },
    { id: "beto", text: t("stage.beto"), settled: true },
  ]
  const status = finished ? describeQueue(settings, summary) : playing ? "playing" : "ready"
  const title = t(`status.${status}.title`)
  const detail = t(`status.${status}.detail`, { rate: String(Math.round(download)) })

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <QueueChart mine={mine} now={phase === "ready" ? -1 : now} finished={finished} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={QUEUE_LEGEND.map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))}>
        {(stage) => (
          <QueueStage
            labels={labels}
            packets={packets}
            split={discipline !== "single"}
            clock={clock}
            playing={playing}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A run keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("whoLeaves")}
            options={DISCIPLINES.map((id) => ({ id, label: t(`disciplines.${id}`) }))}
            value={discipline}
            onChange={(id) => configure({ discipline: id })}
          />
          <label className="control">
            <span>{t("link")}</span>
            <select value={rate} onChange={({ target }) => configure({ rate: Number(target.value) as QueueSettings["rate"] })}>
              {LINK_RATES.map(({ rate, label }) => (
                <option key={rate} value={rate}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("calls")}</span>
            <select value={calls} onChange={({ target }) => configure({ calls: Number(target.value) as QueueSettings["calls"] })}>
              {CALL_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t.rich("room", { ...TAGS, value: room })}</span>
            <input
              type="range"
              {...ROOM_RANGE}
              value={room}
              onChange={({ target }) => configure({ room: target.valueAsNumber })}
            />
          </label>
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => play()}>
          <Play aria-hidden="true" className="size-4" />
          {shared("play")}
        </button>
        <button type="button" className="button" aria-disabled={!playing} onClick={finish}>
          <SkipForward aria-hidden="true" className="size-4" />
          {shared("toEnd")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("queue")}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <EventText name={title} detail={detail} />
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2">
            <Figure label={t("longestWait")} value={finished ? `${Math.round(wait)} ms` : "–"} />
            <Figure label={t("variation")} value={finished ? `${Math.round(variation)} ms` : "–"} />
            <Figure label={t("lost")} value={finished ? `${Math.round(lost)}%` : "–"} />
            <Figure label={t("downloadRate")} value={finished ? String(Math.round(download)) : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
