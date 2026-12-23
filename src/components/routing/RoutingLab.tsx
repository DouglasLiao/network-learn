"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowRight, Cable, ChevronLeft, ChevronRight, RotateCcw, Route, StepForward, Unplug, X } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import PlayButton from "@/components/lesson/PlayButton"
import type { Tab } from "@/components/lesson/Tabs"
import { INITIAL_SELECTION, MAX_COST, ROUTERS, ROUTING_LEGEND, type RouterId } from "@/constants/routing"
import type { Mission } from "@/content/lessons"
import { originalRoute, type Algorithm } from "@/engines/routing/network"
import { usePlaying } from "@/hooks/usePlaying"
import { useRoutedNetwork } from "@/hooks/useRoutedNetwork"
import { completeMission } from "@/lib/progress"
import { travelTimeFor } from "@/scenes/lessons/layouts/routing"

import { describeEvent, describeRoute } from "./describe"
import DijkstraTable from "./DijkstraTable"
import TraceResult from "./TraceResult"
import VectorTable from "./VectorTable"

const RoutingStage = dynamic(() => import("@/scenes/lessons/RoutingStage"), { ssr: false })

const ALGORITHMS: readonly { id: Algorithm, label: string }[] = [
  { id: "link-state", label: "Estado de enlace" },
  { id: "distance-vector", label: "Vetor de distâncias" },
]

const ENDS = [
  { end: "source", label: "Origem" },
  { end: "destination", label: "Destino" },
] as const

export default function RoutingLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playing, togglePlaying, play } = usePlaying()
  const { network, snapshot, act, restart } = useRoutedNetwork({ playing, travelTimeFor })
  const { links, source, destination, algorithm, steps, rounds, converged, nextHops, route, cost, trace } = snapshot
  const usesVectors = algorithm === "distance-vector"

  const [selectedId, setSelectedId] = useState(INITIAL_SELECTION)
  const selected = links.find(({ id }) => id === selectedId) ?? links[0]
  /** Step chosen by the reader, or null to follow the finished algorithm. */
  const [stepChoice, setStepChoice] = useState<number | null>(null)
  const stepIndex = Math.min(stepChoice ?? Infinity, steps.length - 1)

  const arrives = route.outcome === "arrives"
  const expired = snapshot.expired > 0

  useEffect(() => {
    const everyLinkUp = links.every(({ up }) => up)
    const detoured = arrives && route.path.join() !== originalRoute({ source, destination }).join()
    if (!usesVectors && everyLinkUp && detoured) completeMission("rede-desvio")
    if (usesVectors && converged && arrives) completeMission("rede-vetor")
    if (expired) completeMission("rede-ttl")
  }, [arrives, converged, destination, expired, links, route, source, usesVectors])

  const latest = rounds[rounds.length - 1]
  const labels = ROUTERS.map((id) => {
    const distance = usesVectors ? latest[id].distance : steps[stepIndex].distance[id]
    return {
      id,
      text: `${id}: ${distance === Infinity ? "∞" : distance}`,
      settled: usesVectors ? distance < Infinity : steps[stepIndex].settled.includes(id),
    }
  })

  const advancePacket = () => {
    if (playing) togglePlaying()
    act((current) => current.advancePacket())
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Algoritmo de roteamento" className="p-4">
          <div role="group" aria-label="Algoritmo" className="mb-3 grid grid-cols-2 gap-1.5">
            {ALGORITHMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === algorithm}
                className={`button ${id === algorithm ? "button-primary" : ""}`}
                onClick={() => id !== algorithm && act((current) => current.chooseAlgorithm(id))}
              >
                {label}
              </button>
            ))}
          </div>
          <dl className="mb-3 grid grid-cols-3 gap-x-4 gap-y-2 sm:flex sm:justify-between">
            <Figure label="Saltos" value={arrives ? String(route.path.length - 1) : "–"} />
            <Figure label="Custo" value={arrives ? String(cost) : "∞"} />
            <Figure
              label={usesVectors ? "Rodadas" : "Passos"}
              value={String(usesVectors ? rounds.length - 1 : steps.length)}
            />
            <Figure label="Entregues" value={String(snapshot.delivered)} />
            <Figure label="Perdidos" value={String(snapshot.lost)} />
            <Figure label="TTL zerado" value={String(snapshot.expired)} />
          </dl>
          <div className="mb-2 flex min-h-7 items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">
              {usesVectors ? `Distância até ${destination}` : `Dijkstra a partir de ${source}`}
            </h2>
            {usesVectors ? (
              converged ? (
                <span className="text-sm text-done">{`Convergiu em ${rounds.length - 1} rodadas`}</span>
              ) : (
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-1 text-sm underline"
                  onClick={() => act((current) => current.exchange())}
                >
                  Próxima rodada
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              )
            ) : (
              <div className="flex items-center gap-1 text-sm">
                <button
                  type="button"
                  aria-label="Passo anterior"
                  className="step-button"
                  disabled={stepIndex === 0}
                  onClick={() => setStepChoice(stepIndex - 1)}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
                <span className="tabular-nums">{`Passo ${stepIndex + 1} de ${steps.length}`}</span>
                <button
                  type="button"
                  aria-label="Próximo passo"
                  className="step-button"
                  disabled={stepIndex === steps.length - 1}
                  onClick={() => setStepChoice(stepIndex + 1)}
                >
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              </div>
            )}
          </div>
          {usesVectors ? (
            <VectorTable rounds={rounds} destination={destination} />
          ) : (
            <DijkstraTable steps={steps} source={source} current={stepIndex} onSelect={setStepChoice} />
          )}
          <p className="mt-2 text-xs text-ink-soft">
            {usesVectors
              ? "Cada célula traz a distância em que o roteador acredita e o vizinho que a anunciou."
              : "Cada célula traz o menor custo conhecido e por qual vizinho ele chega."}
          </p>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={ROUTING_LEGEND}>
        {(stage) => (
          <RoutingStage
            network={network}
            links={links}
            source={source}
            destination={destination}
            route={route.path}
            labels={labels}
            selectedId={selected.id}
            onSelect={setSelectedId}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" onClick={advancePacket}>
            <StepForward aria-hidden="true" className="size-4" />
            Avançar pacote
          </button>
          <PlayButton playing={playing} onToggle={togglePlaying} />
          <button
            type="button"
            className="button"
            onClick={() => {
              act(({ traffic }) => traffic.startTrace())
              play()
            }}
          >
            <Route aria-hidden="true" className="size-4" />
            Traceroute
          </button>
          <button
            type="button"
            className="button"
            onClick={() => {
              restart()
              setStepChoice(null)
            }}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Reiniciar
          </button>
        </div>
        {ENDS.map(({ end, label }) => (
          <label key={end} className="control">
            {label}
            <select
              value={snapshot[end]}
              onChange={({ target }) => act((current) => current.moveEnds({ [end]: target.value as RouterId }))}
            >
              {ROUTERS.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="control">
          Enlace
          <select value={selected.id} onChange={({ target }) => setSelectedId(target.value)}>
            {links.map(({ id, a, b }) => (
              <option key={id} value={id}>{`${a}–${b}`}</option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>
            Custo: <strong>{selected.cost}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={MAX_COST}
            value={selected.cost}
            disabled={!selected.up}
            onChange={({ target }) => act((current) => current.updateLink(selected.id, { cost: target.valueAsNumber }))}
          />
        </label>
        <button
          type="button"
          className={`button ${selected.up ? "" : "button-danger"}`}
          onClick={() => act((current) => current.updateLink(selected.id, { up: !selected.up }))}
        >
          {selected.up ? (
            <Unplug aria-hidden="true" className="size-4" />
          ) : (
            <Cable aria-hidden="true" className="size-4" />
          )}
          {`${selected.up ? "Derrubar" : "Religar"} ${selected.a}–${selected.b}`}
        </button>
      </Panel>

      {trace ? (
        <Panel label="Traceroute">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">{`Traceroute de ${source} a ${destination}`}</h2>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1 text-sm underline"
              onClick={() => act(({ traffic }) => traffic.closeTrace())}
            >
              <X aria-hidden="true" className="size-4" />
              Voltar às tabelas
            </button>
          </div>
          <TraceResult trace={trace} />
        </Panel>
      ) : (
        <Panel label="Tabelas de repasse">
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 className="font-display text-xl font-semibold">Quem repassa para quem</h2>
            <p className="text-sm text-ink-soft">
              {snapshot.lastEvent
                ? describeEvent(snapshot.lastEvent)
                : `Cada roteador guarda só o próximo salto até ${destination}.`}
            </p>
          </div>
          <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {ROUTERS.filter((id) => id !== destination).map((id) => (
              <li
                key={id}
                className={`flex items-center justify-center gap-1.5 border-2 py-1 font-mono text-sm ${
                  route.path.includes(id) ? "border-packet" : "border-ink/25 text-ink-soft"
                }`}
              >
                {id}
                <ArrowRight aria-hidden="true" className="size-3.5" />
                <span className="sr-only">repassa para</span>
                {nextHops[id] ?? "descarta"}
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <p className="sr-only" aria-live="polite">
        {trace?.done ? "Traceroute concluído." : describeRoute(snapshot)}
      </p>
    </LabLayout>
  )
}
