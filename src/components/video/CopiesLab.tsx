"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Play } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  COPY_LEGEND,
  COPY_SERVERS,
  FILMS,
  HEALTHS,
  RESOLVERS,
  type FilmId,
  type Health,
  type ResolverId,
} from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { stepAt } from "@/engines/video/copies"
import { useCopies } from "@/hooks/useCopies"
import { completeMission } from "@/lib/progress"

import CopyTables from "./CopyTables"
import { describeDelivery, formatMilliseconds, STEP_TEXTS } from "./describe-copies"

const CopiesStage = dynamic(() => import("@/scenes/lessons/CopiesStage"), { ssr: false })

const TROUBLE = {
  ready: { text: "", outcome: undefined },
  full: { text: "Lotado", outcome: "ignored" },
  down: { text: "Fora do ar", outcome: "delivered-corrupted" },
}

export default function CopiesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { request, clock, copies, delivery, running, now, history, configure, setHealth, watch } = useCopies()
  const { film, resolver, health } = request
  const place = RESOLVERS.find(({ id }) => id === resolver)?.place ?? "city"

  useEffect(() => {
    if (history.some(({ hit, server }) => hit && server !== "origin")) completeMission("video-rede-copia")
    if (history.some(({ again }) => again)) completeMission("video-rede-descarte")
    if (history.some(({ detour }) => detour)) completeMission("video-rede-longe")
  }, [history])

  const labels = [
    { id: "viewer", text: "Você", settled: true },
    { id: "resolver", text: "Resolvedor", settled: true },
    { id: "dns", text: "DNS da CDN", settled: true },
    { id: "origin", text: "Origem", settled: true },
    ...COPY_SERVERS.flatMap(({ id, label }) => [
      { id, text: label, settled: true },
      { id: `${id}-health`, ...TROUBLE[health[id]], visible: health[id] !== "ready", settled: true },
    ]),
  ]
  const current = running && delivery ? stepAt(delivery, now) : null
  const { title, detail } = current
    ? STEP_TEXTS[current.step.kind]
    : delivery
      ? describeDelivery(delivery, health)
      : { title: "Escolha um filme", detail: "Os servidores começam vazios e guardam dois filmes cada. A origem tem todos." }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Servidores" className="p-4">
          <CopyTables copies={copies} history={history} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={COPY_LEGEND}>
        {(stage) => (
          <CopiesStage
            labels={labels}
            resolverAt={place}
            copies={copies}
            delivery={delivery}
            clock={clock}
            running={running}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A request keeps the settings that it started with. */}
        <fieldset disabled={running} className="contents">
          <label className="control">
            <span>Filme</span>
            <select value={film} onChange={({ target }) => configure({ film: target.value as FilmId })}>
              {FILMS.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Resolvedor de DNS</span>
            <select value={resolver} onChange={({ target }) => configure({ resolver: target.value as ResolverId })}>
              {RESOLVERS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {COPY_SERVERS.map(({ id, label }) => (
            <label key={id} className="control">
              <span>{label}</span>
              <select value={health[id]} onChange={({ target }) => setHealth(id, target.value as Health)}>
                {HEALTHS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={running} onClick={watch}>
          <Play aria-hidden="true" className="size-4" />
          Assistir
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Pedido">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label="Até começar" value={delivery ? formatMilliseconds(current?.time ?? delivery.total) : "–"} />
            <Figure label="Buscas na origem" value={String(history.filter(({ hit, server }) => !hit || server === "origin").length)} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
