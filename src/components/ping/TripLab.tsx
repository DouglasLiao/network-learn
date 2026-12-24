"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { TRIP_DISTANCES, TRIP_LEGEND, TRIP_MEDIA, TRIP_RATES, TRIP_SIZES } from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { bitsAt, discoveriesOf } from "@/engines/ping/trip"
import { usePingTrip } from "@/hooks/usePingTrip"
import { completeMission } from "@/lib/progress"

import { describeTrip, describeWay, formatTime } from "./describe-trip"
import { TripBar, TripTable } from "./TripPanels"

const PingTripStage = dynamic(() => import("@/scenes/lessons/PingTripStage"), { ssr: false })

const CHOICES = [
  { key: "distance", label: "Distância", options: TRIP_DISTANCES.map(({ km, label }) => ({ value: km, label })) },
  { key: "rate", label: "Taxa", options: TRIP_RATES.map(({ rate, label }) => ({ value: rate, label })) },
  { key: "size", label: "Pacote", options: TRIP_SIZES.map(({ size, label }) => ({ value: size, label })) },
] as const

export default function TripLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { settings, trip, clock, now, phase, runs, send, configure } = usePingTrip()
  const playing = phase === "playing"

  useEffect(() => {
    const { uselessRate, slowToSend, farAndFast } = discoveriesOf(runs)
    if (uselessRate) completeMission("ping-tempo-taxa")
    if (slowToSend) completeMission("ping-tempo-saida")
    if (farAndFast) completeMission("ping-tempo-continente")
  }, [runs])

  const bits = playing ? bitsAt(trip, now) : null
  const { title, detail } =
    phase === "finished"
      ? describeTrip(settings, trip)
      : bits
        ? {
            title: bits.coming ? "A resposta está voltando" : "O pedido está indo",
            detail: "A fileira de cubos são os bits no caminho. Fileira longa: eles demoram a sair. Curta: saem de uma vez.",
          }
        : {
            title: "Quanto tempo vai levar?",
            detail: "Escolha o caminho, a distância, a taxa e o tamanho. Tente adivinhar antes de enviar.",
          }

  const labels = [
    { id: "client", text: "Você", settled: true },
    { id: "server", text: "Servidor", settled: true },
    { id: "way", text: describeWay(settings, trip), settled: false },
  ]

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <TripBar trip={trip} />
          <TripTable runs={runs} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TRIP_LEGEND}>
        {(stage) => (
          <PingTripStage labels={labels} medium={settings.medium} trip={trip} clock={clock} playing={playing} {...stage} />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A ping keeps the settings that it left with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label="Caminho"
            options={TRIP_MEDIA}
            value={settings.medium}
            onChange={(medium) => configure({ medium })}
          />
          {CHOICES.map(({ key, label, options }) => (
            <label key={key} className="control">
              {label}
              <select value={settings[key]} onChange={({ target }) => configure({ [key]: Number(target.value) })}>
                {options.map(({ value, label: text }) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={send}>
          <Send aria-hidden="true" className="size-4" />
          Enviar ping
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Tempo" className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 p-3">
        <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <dl className="min-w-32">
          <Figure label="Cronômetro" value={phase === "ready" ? "–" : formatTime(now)} />
        </dl>
      </Panel>
    </LabLayout>
  )
}
