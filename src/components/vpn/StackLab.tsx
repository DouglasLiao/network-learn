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
import { CARRIERS, DOWNLOADS, PIECE_COLORS, PIECE_TONES, REPEATED_SHARE, STACK_SIZE, TUNNEL_LOSS_RANGE } from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { deliveredAt, hasCollapse, hasTie, twinOf } from "@/engines/vpn/stacked"
import { useStackedTcp } from "@/hooks/useStackedTcp"
import { completeMission } from "@/lib/progress"

import { describeRun, slowdownOf } from "./describe-stacked"
import ProgressChart, { type Line } from "./ProgressChart"
import StackTable from "./StackTable"

const StackStage = dynamic(() => import("@/scenes/lessons/StackStage"), { ssr: false })

export default function StackLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("vpn-stack.lab")
  const common = useTranslations("common.lesson")
  const { settings, clock, now, phase, run, records, start, configure } = useStackedTcp()
  const { carrier, loss, downloads } = settings
  const running = phase === "running"
  const finished = phase === "finished"
  const twin = twinOf(settings, records)

  useEffect(() => {
    if (hasTie(records)) completeMission("vpn-empate")
    if (records.some(({ carrier, run }) => carrier === "tcp" && run.repeated >= STACK_SIZE * REPEATED_SHARE)) {
      completeMission("vpn-em-dobro")
    }
    if (hasCollapse(records)) completeMission("vpn-colapso")
  }, [records])

  const lines: readonly Line[] = [
    ...(twin ? [{ carrier: twin.carrier, run: twin.run, until: twin.run.total }] : []),
    { carrier, run, until: now },
  ]

  const labels = [
    { id: "you", text: t("places.you"), settled: true },
    { id: "gateway", text: t("places.gateway"), settled: true },
    { id: "line", text: t("places.line"), settled: false },
    { id: "held", text: t("places.held"), settled: false },
  ]
  const watching = carrier === "udp" ? "watchingUdp" : "watchingTcp"
  const status = finished ? describeRun(settings, run, twin) : running ? watching : "ready"
  const values = {
    parts: STACK_SIZE,
    time: run.total,
    share: Math.round((run.repeated / STACK_SIZE) * 100),
    ratio: twin ? slowdownOf(settings, run, twin) : 1,
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("measurements")} className="p-4">
          <ProgressChart lines={lines} />
          <StackTable records={records} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={PIECE_TONES.map((tone) => ({ color: PIECE_COLORS[tone], label: t(`legend.${tone}`) }))}>
        {(stage) => (
          <StackStage
            labels={labels}
            carrier={carrier}
            downloads={Number(downloads)}
            run={run}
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
            label={t("tunnel")}
            options={CARRIERS.map((id) => ({ id, label: t(`carriers.${id}`) }))}
            value={carrier}
            onChange={(id) => configure({ carrier: id })}
          />
          <ModeSwitch
            label={t("atOnce")}
            options={DOWNLOADS.map((id) => ({ id, label: t("downloads", { count: Number(id) }) }))}
            value={downloads}
            onChange={(id) => configure({ downloads: id })}
          />
          <label className="control">
            <span>{t.rich("loss", { ...TAGS, loss })}</span>
            <input
              type="range"
              {...TUNNEL_LOSS_RANGE}
              value={loss}
              onChange={({ target }) => configure({ loss: target.valueAsNumber })}
            />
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
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{t(`status.${status}.title`, values)}</h2>
            <p className="text-sm text-ink-soft">{t(`status.${status}.detail`, values)}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label={t("delivered")} value={`${Math.floor(deliveredAt(run, now))}%`} />
            <Figure label={t("networkTime")} value={t("seconds", { time: now })} />
            <Figure label={t("repeated")} value={finished ? String(run.repeated) : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
