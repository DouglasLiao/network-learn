"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Cable, FileX, Hourglass, Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  EXCHANGERS,
  MAIL_COLORS,
  RETRY,
  ROUTE_BATCHES,
  ROUTE_LEGEND,
  ROUTE_PLACES,
  ROUTE_QUEUE_LIMIT,
  type ExchangerId,
  type RoutePlace,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { useExchangers } from "@/hooks/useExchangers"
import { completeMission } from "@/lib/progress"

import { describeRoute, receivedBy } from "./describe-route"
import RecordTable from "./RecordTable"

const ExchangerStage = dynamic(() => import("@/scenes/lessons/ExchangerStage"), { ssr: false })

const PLACES = Object.keys(ROUTE_PLACES) as RoutePlace[]
const HOSTS = Object.keys(EXCHANGERS) as ExchangerId[]
const isHost = (place: RoutePlace): place is ExchangerId => place in EXCHANGERS

export default function ExchangerLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, said, route, deliver, configure } = useExchangers()
  const { published, up, cable, queue, delivered, droppedPackets } = route

  useEffect(() => {
    if (delivered.some(({ fallback }) => fallback)) completeMission("email-reserva")
    if (new Set(delivered.flatMap(({ drawn, host }) => (drawn ? host : []))).size > 1) completeMission("email-empate")
    if (delivered.some(({ host }) => host === "site")) completeMission("email-sem-mx")
  }, [delivered])

  const labels = PLACES.map((id) => {
    if (id === "outbox") return { id, text: `${ROUTE_PLACES.outbox}: ${queue} na fila`, settled: true }
    if (!isHost(id)) return { id, text: ROUTE_PLACES[id], settled: current?.from === id || current?.to === id }
    return {
      id,
      text: up[id] ? ROUTE_PLACES[id] : `${ROUTE_PLACES[id]}: caiu`,
      settled: true,
      outcome: up[id] ? undefined : "delivered-corrupted",
    }
  })
  const { title, detail } = current
    ? { title: `${ROUTE_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeRoute(route, said.length > 0)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Pacotes descartados" value={String(droppedPackets)} />
            <Figure label="Na fila" value={String(queue)} />
            <Figure label="Entregues" value={String(delivered.length)} />
          </dl>
          <Transcript
            lines={said.map(({ from, tone, text }) => ({ speaker: ROUTE_PLACES[from], text, color: MAIL_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={ROUTE_LEGEND}>
        {(stage) => (
          <ExchangerStage
            labels={labels}
            piles={[
              { at: "outbox", letters: Array.from({ length: queue }, () => undefined) },
              ...HOSTS.map((at) => ({ at, letters: Array.from({ length: receivedBy(route, at) }, () => undefined) })),
            ]}
            cable={cable}
            off={HOSTS.filter((id) => !up[id])}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {ROUTE_BATCHES.map((count, i) => (
          <button
            key={count}
            type="button"
            className={`button ${i === 0 ? "button-primary" : ""}`}
            aria-disabled={playing || queue + count > ROUTE_QUEUE_LIMIT}
            onClick={() => queue + count <= ROUTE_QUEUE_LIMIT && deliver(count)}
          >
            <Send aria-hidden="true" className="size-4" />
            {`Enviar ${count}`}
          </button>
        ))}
        <button type="button" className="button" aria-disabled={playing || queue === 0} onClick={() => deliver(0)}>
          <Hourglass aria-hidden="true" className="size-4" />
          {`Esperar ${RETRY.first} min`}
        </button>
        <button
          type="button"
          className={`button ${cable ? "" : "button-danger"}`}
          aria-disabled={playing}
          onClick={() => configure({ cable: !cable })}
        >
          <Cable aria-hidden="true" className="size-4" />
          {cable ? "Cortar cabo da loja" : "Religar cabo da loja"}
        </button>
        <button
          type="button"
          className={`button ${published ? "" : "button-danger"}`}
          aria-disabled={playing}
          onClick={() => configure({ published: !published })}
        >
          <FileX aria-hidden="true" className="size-4" />
          {published ? "Apagar os MX" : "Publicar os MX"}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Registros">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <RecordTable
          route={route}
          disabled={playing}
          onPreference={(id, value) => configure({ preference: { ...route.preference, [id]: value } })}
          onToggle={(id) => configure({ up: { ...up, [id]: !up[id] } })}
        />
      </Panel>
    </LabLayout>
  )
}
