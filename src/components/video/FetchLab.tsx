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
import {
  DISTANCES,
  FETCH_LEGEND,
  FETCH_MODES,
  FETCH_TIME,
  PART_SIZES,
  PHASES,
  USE_LIMITS,
  type DistanceId,
  type PartSize,
} from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { phaseAt } from "@/engines/video/fetching"
import { useFetching } from "@/hooks/useFetching"
import { completeMission } from "@/lib/progress"

import { describeFetch, formatSeconds } from "./describe-fetch"
import RateChart from "./RateChart"
import RunTable from "./RunTable"

const FetchStage = dynamic(() => import("@/scenes/lessons/FetchStage"), { ssr: false })

const WHY = {
  open: "Uma ida e volta para o TCP e outra para o TLS. Nenhum vídeo ainda.",
  ask: "O pedido vai, e o primeiro byte leva uma ida e volta para aparecer.",
  send: "A janela dobra a cada ida e volta, até encher a rede.",
}

export default function FetchLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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
    { id: "tv", text: "Sua TV", settled: true },
    ...DISTANCES.map(({ id, short, roundTrip }) => ({ id, text: `${short}: ${Math.round(roundTrip * 1000)} ms`, settled: id === distance })),
  ]
  const kind = running ? phaseAt(fetching, now)?.kind : undefined
  const { title, detail } = finished
    ? describeFetch(settings, fetching)
    : kind
      ? { title: PHASES[kind].label, detail: WHY[kind] }
      : { title: "Pronto para baixar", detail: `São ${FETCH_TIME} s de vídeo em 1080p, por uma rede de 20 Mb/s.` }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <RateChart fetching={fetching} now={now} />
          <RunTable runs={runs} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={FETCH_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A download keeps the settings that it started with. */}
        <fieldset disabled={running} className="contents">
          <ModeSwitch label="Pedidos" options={FETCH_MODES} value={mode} onChange={(id) => configure({ mode: id })} />
          <label className="control">
            <span>Servidor</span>
            <select value={distance} onChange={({ target }) => configure({ distance: target.value as DistanceId })}>
              {DISTANCES.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Partes de</span>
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
          Baixar
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Download">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label="Tempo" value={formatSeconds(now)} />
            <Figure label="Uso da rede" value={finished ? `${Math.round(fetching.used)}%` : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
