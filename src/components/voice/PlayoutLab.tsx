"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Play } from "lucide-react"

import EventText from "@/components/lesson/EventText"
import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  DELAY_LIMITS,
  FATE_IDS,
  FATES,
  HEARD_LIMITS,
  JITTER_RANGE,
  LOSS_RANGE,
  PENDING_COLOR,
  VOICE_MODES,
  WAIT_RANGE,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { usePlayout } from "@/hooks/usePlayout"
import { completeMission } from "@/lib/progress"

import DelayChart from "./DelayChart"
import { describeRun } from "./describe-voice"
import SpeechStrip from "./SpeechStrip"

const VoiceStage = dynamic(() => import("@/scenes/lessons/VoiceStage"), { ssr: false })

const SLIDERS = [
  { key: "jitter", range: JITTER_RANGE },
  { key: "loss", range: LOSS_RANGE },
  { key: "wait", range: WAIT_RANGE },
] as const

export default function PlayoutLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("voice-playout.lab")
  const shared = useTranslations("voice-shared.lab")
  const common = useTranslations("common.lesson")
  const { settings, clock, now, phase, playing, finished, packets, summary, play, configure } = usePlayout()
  const { mode, jitter, loss, wait } = settings
  const { heard, delay, rating, count } = summary

  useEffect(() => {
    if (!finished) return
    if (mode === "plain" && jitter >= 40 && rating === "good") completeMission("voz-limpa")
    if (mode === "copy" && loss >= 10 && heard >= HEARD_LIMITS.good) completeMission("voz-copia")
    if (mode === "resend" && loss >= 5 && heard < HEARD_LIMITS.bearable) completeMission("voz-tcp")
  }, [finished, mode, jitter, loss, heard, rating])

  const status = finished ? describeRun(settings, summary) : playing ? "speaking" : "ready"
  const title = status === "speaking" ? shared("speaking") : t(`status.${status}.title`)
  const detail = t(`status.${status}.detail`, { delay: String(delay), limit: String(DELAY_LIMITS.good) })
  const labels = [
    { id: "ana", text: t("stage.speaker"), settled: true },
    { id: "shelf", text: t("stage.wait"), settled: true },
    { id: "beto", text: shared("betoHears"), settled: true },
  ]
  const legend = [
    { color: PENDING_COLOR, label: t("legend.moving") },
    ...FATE_IDS.map((id) => ({ color: FATES[id], label: shared(`fates.${id}`) })),
  ]

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <DelayChart packets={packets} wait={wait} now={phase === "ready" ? -1 : now} count={count} finished={finished} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => <VoiceStage labels={labels} packets={packets} clock={clock} playing={playing} {...stage} />}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A run keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("transport")}
            options={VOICE_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
            value={mode}
            onChange={(id) => configure({ mode: id })}
          />
          {SLIDERS.map(({ key, range }) => (
            <label key={key} className="control">
              <span>{t.rich(`sliders.${key}`, { ...TAGS, value: settings[key] })}</span>
              <input
                type="range"
                {...range}
                value={settings[key]}
                onChange={({ target }) => configure({ [key]: target.valueAsNumber })}
              />
            </label>
          ))}
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => play()}>
          <Play aria-hidden="true" className="size-4" />
          {shared("play")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={shared("speech")}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <EventText name={title} detail={detail} />
          </div>
          <dl className="flex gap-6">
            <Figure label={shared("heard")} value={finished ? `${Math.round(heard)}%` : "–"} />
            <Figure label={t("mouthToEar")} value={`${delay} ms`} />
            <Figure label={t("quality")} value={finished ? t(`ratings.${rating}`) : "–"} />
          </dl>
        </div>
        <SpeechStrip packets={packets} now={phase === "ready" ? -1 : now} />
      </Panel>
    </LabLayout>
  )
}
