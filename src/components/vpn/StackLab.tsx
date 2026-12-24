"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Download } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { CARRIERS, DOWNLOADS, PIECES, REPEATED_SHARE, STACK_SIZE, TUNNEL_LOSS_RANGE } from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { deliveredAt, hasCollapse, hasTie, twinOf } from "@/engines/vpn/stacked"
import { useStackedTcp } from "@/hooks/useStackedTcp"
import { completeMission } from "@/lib/progress"

import { describeRun, formatTime, WATCHING } from "./describe-stacked"
import ProgressChart, { type Line } from "./ProgressChart"
import StackTable from "./StackTable"

const StackStage = dynamic(() => import("@/scenes/lessons/StackStage"), { ssr: false })

const LEGEND = Object.values(PIECES)

export default function StackLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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
    { id: "you", text: "Você", settled: true },
    { id: "gateway", text: "Gateway", settled: true },
    { id: "line", text: "Fila para entrar", settled: false },
    { id: "held", text: "Esperando a vez", settled: false },
  ]
  const { title, detail } = finished
    ? describeRun(settings, run, twin)
    : running
      ? WATCHING[carrier]
      : { title: "Pronto para baixar", detail: `São ${STACK_SIZE} partes no total, com um ou com quatro downloads.` }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <ProgressChart lines={lines} />
          <StackTable records={records} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A download keeps the settings that it started with. */}
        <fieldset disabled={running} className="contents">
          <ModeSwitch label="Túnel" options={CARRIERS} value={carrier} onChange={(id) => configure({ carrier: id })} />
          <ModeSwitch
            label="Downloads ao mesmo tempo"
            options={DOWNLOADS}
            value={downloads}
            onChange={(id) => configure({ downloads: id })}
          />
          <label className="control">
            <span>
              Perda: <strong>{loss}%</strong>
            </span>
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
          Baixar
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Download">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label="Entregue" value={`${Math.floor(deliveredAt(run, now))}%`} />
            <Figure label="Tempo na rede" value={formatTime(now)} />
            <Figure label="Partes em dobro" value={finished ? String(run.repeated) : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
