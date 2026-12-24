"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Play } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { HEARD_LIMITS, JITTER_RANGE, LOSS_RANGE, VOICE_LEGEND, VOICE_MODES, WAIT_RANGE } from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { usePlayout } from "@/hooks/usePlayout"
import { completeMission } from "@/lib/progress"

import DelayChart from "./DelayChart"
import { describeRun, RATINGS } from "./describe-voice"
import SpeechStrip from "./SpeechStrip"

const VoiceStage = dynamic(() => import("@/scenes/lessons/VoiceStage"), { ssr: false })

const LABELS = [
  { id: "ana", text: "Você fala", settled: true },
  { id: "shelf", text: "Espera", settled: true },
  { id: "beto", text: "Beto ouve", settled: true },
]

const SLIDERS = [
  { key: "jitter", label: "Variação", unit: " ms", range: JITTER_RANGE },
  { key: "loss", label: "Perda", unit: "%", range: LOSS_RANGE },
  { key: "wait", label: "Espera", unit: " ms", range: WAIT_RANGE },
] as const

export default function PlayoutLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { settings, clock, now, phase, playing, finished, packets, summary, play, configure } = usePlayout()
  const { mode, jitter, loss, wait } = settings
  const { heard, delay, rating, count } = summary

  useEffect(() => {
    if (!finished) return
    if (mode === "plain" && jitter >= 40 && rating === "good") completeMission("voz-limpa")
    if (mode === "copy" && loss >= 10 && heard >= HEARD_LIMITS.good) completeMission("voz-copia")
    if (mode === "resend" && loss >= 5 && heard < HEARD_LIMITS.bearable) completeMission("voz-tcp")
  }, [finished, mode, jitter, loss, heard, rating])

  const { title, detail } = finished
    ? describeRun(settings, summary)
    : playing
      ? { title: "Você está falando", detail: "Cada bloco leva 20 ms da sua voz. A cena mostra tudo mais devagar." }
      : { title: "Pronto para tocar", detail: "São 2 segundos de fala, em 100 pacotes. Toque e veja quais chegam a tempo." }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <DelayChart packets={packets} wait={wait} now={phase === "ready" ? -1 : now} count={count} finished={finished} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={VOICE_LEGEND}>
        {(stage) => <VoiceStage labels={LABELS} packets={packets} clock={clock} playing={playing} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A run keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch label="Transporte" options={VOICE_MODES} value={mode} onChange={(id) => configure({ mode: id })} />
          {SLIDERS.map(({ key, label, unit, range }) => (
            <label key={key} className="control">
              <span>
                {label}:{" "}
                <strong>
                  {settings[key]}
                  {unit}
                </strong>
              </span>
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
          Tocar
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Fala">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label="Fala ouvida" value={finished ? `${Math.round(heard)}%` : "–"} />
            <Figure label="Boca ao ouvido" value={`${delay} ms`} />
            <Figure label="Qualidade" value={finished ? RATINGS[rating] : "–"} />
          </dl>
        </div>
        <SpeechStrip packets={packets} now={phase === "ready" ? -1 : now} />
      </Panel>
    </LabLayout>
  )
}
