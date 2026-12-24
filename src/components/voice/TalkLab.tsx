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
  HIDDEN_LIMIT,
  LOSS_KINDS,
  MARGIN_RANGE,
  MEMORIES,
  PACKET_TIME,
  PENDING_COLOR,
  TALK_FATE_IDS,
  TALK_FATES,
  TALK_GOALS,
  TALK_SHAPE,
  WAIT_MODES,
  WAIT_RANGE,
  WEATHERS,
  type LossKind,
  type WeatherId,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { useTalk } from "@/hooks/useTalk"
import { completeMission } from "@/lib/progress"

import { describeTalk } from "./describe-talk"
import TalkChart from "./TalkChart"
import TalkRuns from "./TalkRuns"

const TalkStage = dynamic(() => import("@/scenes/lessons/TalkStage"), { ssr: false })

/** What is heard in the place of a missing piece. */
const GAPS = ["silence", "repeat"] as const

export default function TalkLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("voice-talk.lab")
  const shared = useTranslations("voice-shared.lab")
  const common = useTranslations("common.lesson")
  const { settings, clock, now, phase, playing, finished, result: talk, runs, play, finish, configure } = useTalk()
  const { waitMode, wait, memory, margin, weather, loss, conceal } = settings
  const { share, delay } = talk

  useEffect(() => {
    const saved = runs.filter(({ settings, result }) => settings.weather === "storm" && result.share.heard >= TALK_GOALS.heard)
    const disguised = runs.filter(({ settings }) => settings.conceal)
    if (saved.some(({ settings }) => settings.waitMode === "fixed")) completeMission("voz-destino-fixa")
    if (saved.some(({ settings, result }) => settings.waitMode === "adaptive" && result.delay <= TALK_GOALS.delay)) {
      completeMission("voz-destino-adaptada")
    }
    if (
      disguised.some(({ settings, result }) => settings.loss === "spread" && result.share.lost <= TALK_GOALS.disguised) &&
      disguised.some(({ settings, result }) => settings.loss === "burst" && result.share.lost >= TALK_GOALS.exposed)
    ) {
      completeMission("voz-destino-disfarce")
    }
  }, [runs])

  const status = finished ? describeTalk(settings, talk) : playing ? "speaking" : "ready"
  const title = status === "speaking" ? shared("speaking") : t(`status.${status}.title`)
  const detail = t(`status.${status}.detail`, {
    phrases: TALK_SHAPE.phrases,
    limit: HIDDEN_LIMIT * PACKET_TIME,
    average: String(Math.round(delay)),
  })
  const labels = [
    { id: "mark", text: t("stage.mark"), settled: true },
    { id: "ear", text: shared("betoHears"), settled: true },
  ]
  const legend = [
    { color: PENDING_COLOR, label: t("legend.waiting") },
    ...TALK_FATE_IDS.map((id) => ({ color: TALK_FATES[id], label: shared(`fates.${id}`) })),
  ]

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <TalkChart talk={talk} weather={weather} now={phase === "ready" ? -1 : now} finished={finished} />
          <TalkRuns runs={runs} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => <TalkStage labels={labels} talk={talk} clock={clock} playing={playing} {...stage} />}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A call keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("wait")}
            options={WAIT_MODES.map((id) => ({ id, label: t(`waitModes.${id}`) }))}
            value={waitMode}
            onChange={(id) => configure({ waitMode: id })}
          />
          {waitMode === "fixed" ? (
            <label className="control">
              <span>{t.rich("waitValue", { ...TAGS, value: wait })}</span>
              <input type="range" {...WAIT_RANGE} value={wait} onChange={({ target }) => configure({ wait: target.valueAsNumber })} />
            </label>
          ) : (
            <>
              <label className="control">
                <span>{t("memory")}</span>
                <select value={memory} onChange={({ target }) => configure({ memory: Number(target.value) })}>
                  {MEMORIES.map(({ id, weight }) => (
                    <option key={id} value={weight}>
                      {t(`memories.${id}`)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="control">
                <span>{t.rich("margin", { ...TAGS, value: margin })}</span>
                <input
                  type="range"
                  {...MARGIN_RANGE}
                  value={margin}
                  onChange={({ target }) => configure({ margin: target.valueAsNumber })}
                />
              </label>
            </>
          )}
          <label className="control">
            <span>{t("network")}</span>
            <select value={weather} onChange={({ target }) => configure({ weather: target.value as WeatherId })}>
              {WEATHERS.map(({ id }) => (
                <option key={id} value={id}>
                  {t(`weathers.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("loss")}</span>
            <select value={loss} onChange={({ target }) => configure({ loss: target.value as LossKind })}>
              {LOSS_KINDS.map((id) => (
                <option key={id} value={id}>
                  {t(`losses.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("gaps")}</span>
            <select
              value={conceal ? "repeat" : "silence"}
              onChange={({ target }) => configure({ conceal: target.value === "repeat" })}
            >
              {GAPS.map((id) => (
                <option key={id} value={id}>
                  {t(`gapModes.${id}`)}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div role="group" aria-label={shared("call")} className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => play()}>
            <Play aria-hidden="true" className="size-4" />
            {t("speak")}
          </button>
          <button type="button" className="button" aria-disabled={!playing} onClick={finish}>
            <SkipForward aria-hidden="true" className="size-4" />
            {shared("toEnd")}
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={shared("speech")}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <EventText name={title} detail={detail} />
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2">
            <Figure label={shared("heard")} value={finished ? `${Math.round(share.heard)}%` : "–"} />
            <Figure label={t("holes")} value={finished ? `${Math.round(share.late + share.lost)}%` : "–"} />
            <Figure label={t("averageDelay")} value={finished ? `${Math.round(delay)} ms` : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
