"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Play, SkipForward } from "lucide-react"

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
import type { QueueSettings } from "@/engines/voice/queue"
import { useQueue } from "@/hooks/useQueue"
import { completeMission } from "@/lib/progress"

import { describeQueue, rateName } from "./describe-queue"
import QueueChart from "./QueueChart"

const QueueStage = dynamic(() => import("@/scenes/lessons/QueueStage"), { ssr: false })

export default function QueueLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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
    { id: "ana", text: calls === 1 ? "Você" : `Você e mais ${calls - 1}`, settled: true },
    { id: "download", text: "Download", settled: true },
    { id: "single", text: "Fila única", settled: true, visible: discipline === "single" },
    { id: "voice", text: "Fila da voz", settled: true, visible: discipline !== "single" },
    { id: "data", text: "Fila do download", settled: true, visible: discipline !== "single" },
    { id: "exit", text: `Saída: ${rateName(rate)}`, settled: true },
    { id: "beto", text: "Outro lado", settled: true },
  ]
  const { title, detail } = finished
    ? describeQueue(settings, summary)
    : playing
      ? { title: "Todos querem sair", detail: "Um pacote sai por vez. Quem chega antes da sua hora espera na fila." }
      : { title: "Pronto para tocar", detail: "São 2 s de ligação. Um download pesado começa aos 0,4 s e disputa a mesma saída." }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <QueueChart mine={mine} now={phase === "ready" ? -1 : now} finished={finished} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={QUEUE_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A run keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label="Quem sai primeiro"
            options={DISCIPLINES}
            value={discipline}
            onChange={(id) => configure({ discipline: id })}
          />
          <label className="control">
            <span>Enlace</span>
            <select value={rate} onChange={({ target }) => configure({ rate: Number(target.value) as QueueSettings["rate"] })}>
              {LINK_RATES.map(({ rate, label }) => (
                <option key={rate} value={rate}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Ligações</span>
            <select value={calls} onChange={({ target }) => configure({ calls: Number(target.value) as QueueSettings["calls"] })}>
              {CALL_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>
              Lugares por fila: <strong>{room}</strong>
            </span>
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
          Tocar
        </button>
        <button type="button" className="button" aria-disabled={!playing} onClick={finish}>
          <SkipForward aria-hidden="true" className="size-4" />
          Ir ao fim
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Fila">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2">
            <Figure label="Maior espera" value={finished ? `${Math.round(wait)} ms` : "–"} />
            <Figure label="Variação" value={finished ? `${Math.round(variation)} ms` : "–"} />
            <Figure label="Voz perdida" value={finished ? `${Math.round(lost)}%` : "–"} />
            <Figure label="kb/s do download" value={finished ? String(Math.round(download)) : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
