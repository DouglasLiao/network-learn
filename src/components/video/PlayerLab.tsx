"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { LEVELS, NETWORKS, PART_COLORS, PART_COUNT, PART_TIME, SKIP_TIME, WASTE_GOAL } from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { useDecimal } from "@/hooks/useDecimal"
import { usePlayer } from "@/hooks/usePlayer"
import { completeMission } from "@/lib/progress"

import BufferChart from "./BufferChart"
import { describePlayer } from "./describe-player"
import PartStrip from "./PartStrip"

const PlayerStage = dynamic(() => import("@/scenes/lessons/PlayerStage"), { ssr: false })

const AUTO = "auto"

export default function PlayerLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("video-player.lab")
  const shared = useTranslations("video-shared.lab")
  const common = useTranslations("common.lesson")
  const decimal = useDecimal()
  const { player, snapshot, running, toggle, restart, setNetwork, setQuality, skip } = usePlayer()
  const { phase, time, network, quality, position, stored, measured, stalls, discarded, parts, canSkip } = snapshot
  const smooth = phase === "ended" && stalls === 0 && snapshot.onlyAuto && snapshot.recovered

  useEffect(() => {
    if (stalls > 0) completeMission("video-trava")
    if (smooth) completeMission("video-adapta")
    if (discarded >= WASTE_GOAL) completeMission("video-pulo")
  }, [stalls, smooth, discarded])

  const labels = [
    { id: "server", text: shared("server"), settled: true },
    {
      id: "tv",
      text: phase === "stalled" ? t("stalled") : shared("tv"),
      settled: true,
      outcome: phase === "stalled" ? ("delivered-corrupted" as const) : undefined,
    },
    { id: "shelf", text: t("stored", { seconds: Math.round(stored) }), settled: true },
  ]
  const legend = (["loading", "stored"] as const).map((state) => ({ color: PART_COLORS[state], label: t(`parts.${state}`) }))
  const { status, level } = describePlayer(snapshot)
  const values = {
    parts: PART_COUNT,
    partTime: PART_TIME,
    skip: SKIP_TIME,
    stalls,
    stored: Math.round(stored),
    level: level?.name ?? "",
    rate: decimal(level?.rate ?? 0),
    network: decimal(network),
  }
  const title = t(`status.${status}.title`, values)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={t("figures.stalls")} value={String(stalls)} />
            <Figure label={t("figures.measured")} value={measured === null ? "–" : decimal(measured)} />
            <Figure label={t("figures.discarded")} value={`${Math.round(discarded)} s`} />
          </dl>
          <BufferChart history={snapshot.history} stalls={stalls} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => <PlayerStage labels={labels} player={player} {...stage} />}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          <span>{t("controls.network")}</span>
          <select value={network} onChange={({ target }) => setNetwork(Number(target.value))}>
            {NETWORKS.map((rate) => (
              <option key={rate} value={rate}>
                {decimal(rate)} Mb/s
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>{t("controls.quality")}</span>
          <select
            value={quality}
            onChange={({ target }) => setQuality(target.value === AUTO ? AUTO : Number(target.value))}
          >
            <option value={AUTO}>{t("controls.automatic")}</option>
            {LEVELS.map(({ name, rate }, level) => (
              <option key={name} value={level}>
                {name}, {rate} Mb/s
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label={t("video")} className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" onClick={toggle}>
            {running ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            {t(`controls.${running ? "pause" : phase === "ended" ? "watchAgain" : time > 0 ? "resume" : "watch"}`)}
          </button>
          <button type="button" className="button" aria-disabled={!canSkip || time === 0} onClick={() => time > 0 && skip()}>
            <SkipForward aria-hidden="true" className="size-4" />
            {t("controls.skip", { seconds: SKIP_TIME })}
          </button>
          <button type="button" className="button" onClick={restart}>
            <RotateCcw aria-hidden="true" className="size-4" />
            {shared("startOver")}
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("video")}>
        <div className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{t(`status.${status}.detail`, values)}</p>
        </div>
        <PartStrip parts={parts} position={position} />
        {/* The title changes with every part, so only what matters is announced. */}
        <p className="sr-only" aria-live="polite">
          {phase === "stalled" || phase === "ended" ? title : ""}
        </p>
      </Panel>
    </LabLayout>
  )
}
