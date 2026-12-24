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
  LOSS_KINDS,
  MARGIN_RANGE,
  MEMORIES,
  TALK_GOALS,
  TALK_LEGEND,
  TALK_SHAPE,
  WAIT_MODES,
  WAIT_RANGE,
  WEATHERS,
  type LossKind,
  type WeatherId,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { useTalk } from "@/hooks/useTalk"
import { completeMission } from "@/lib/progress"

import { describeTalk } from "./describe-talk"
import TalkChart from "./TalkChart"
import TalkRuns from "./TalkRuns"

const TalkStage = dynamic(() => import("@/scenes/lessons/TalkStage"), { ssr: false })

const LABELS = [
  { id: "mark", text: "Sai da boca", settled: true },
  { id: "ear", text: "Beto ouve", settled: true },
]
const GAPS = [
  { id: "silence", label: "Silêncio" },
  { id: "repeat", label: "Repetir o anterior" },
] as const

export default function TalkLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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

  const { title, detail } = finished
    ? describeTalk(settings, talk)
    : playing
      ? { title: "Você está falando", detail: "Cada pedaço entra na esteira ao sair da boca. O pacote precisa cair no lugar dele antes do fim." }
      : { title: "Pronto para falar", detail: `São ${TALK_SHAPE.phrases} frases curtas, com pausas. A rede pode mudar no meio.` }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <TalkChart talk={talk} weather={weather} now={phase === "ready" ? -1 : now} finished={finished} />
          <TalkRuns runs={runs} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TALK_LEGEND}>
        {(stage) => <TalkStage labels={LABELS} talk={talk} clock={clock} playing={playing} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A call keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch label="Espera" options={WAIT_MODES} value={waitMode} onChange={(id) => configure({ waitMode: id })} />
          {waitMode === "fixed" ? (
            <label className="control">
              <span>
                Espera: <strong>{wait} ms</strong>
              </span>
              <input type="range" {...WAIT_RANGE} value={wait} onChange={({ target }) => configure({ wait: target.valueAsNumber })} />
            </label>
          ) : (
            <>
              <label className="control">
                <span>Memória</span>
                <select value={memory} onChange={({ target }) => configure({ memory: Number(target.value) })}>
                  {MEMORIES.map(({ weight, label }) => (
                    <option key={weight} value={weight}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="control">
                <span>
                  Margem: <strong>{margin} desvios</strong>
                </span>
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
            <span>Rede</span>
            <select value={weather} onChange={({ target }) => configure({ weather: target.value as WeatherId })}>
              {WEATHERS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Perda</span>
            <select value={loss} onChange={({ target }) => configure({ loss: target.value as LossKind })}>
              {LOSS_KINDS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Faltas</span>
            <select
              value={conceal ? "repeat" : "silence"}
              onChange={({ target }) => configure({ conceal: target.value === "repeat" })}
            >
              {GAPS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div role="group" aria-label="Ligação" className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => play()}>
            <Play aria-hidden="true" className="size-4" />
            Falar
          </button>
          <button type="button" className="button" aria-disabled={!playing} onClick={finish}>
            <SkipForward aria-hidden="true" className="size-4" />
            Ir ao fim
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Fala">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2">
            <Figure label="Fala ouvida" value={finished ? `${Math.round(share.heard)}%` : "–"} />
            <Figure label="Buracos" value={finished ? `${Math.round(share.late + share.lost)}%` : "–"} />
            <Figure label="Demora média" value={finished ? `${Math.round(delay)} ms` : "–"} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
