"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { ArrowRight, Cable, ChevronLeft, ChevronRight, RotateCcw, Route, StepForward, Unplug, X } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import PlayButton from "@/components/lesson/PlayButton"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { INITIAL_SELECTION, MAX_COST, ROUTERS, ROUTING_LEGEND, type RouterId } from "@/constants/routing"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { originalRoute, type Algorithm, type NetworkSnapshot } from "@/engines/routing/network"
import { usePlaying } from "@/hooks/usePlaying"
import { useRoutedNetwork } from "@/hooks/useRoutedNetwork"
import { completeMission } from "@/lib/progress"
import { travelTimeFor } from "@/scenes/lessons/layouts/routing"

import DijkstraTable from "./DijkstraTable"
import TraceResult from "./TraceResult"
import VectorTable from "./VectorTable"

const RoutingStage = dynamic(() => import("@/scenes/lessons/RoutingStage"), { ssr: false })

const ALGORITHMS: readonly Algorithm[] = ["link-state", "distance-vector"]
const ENDS = ["source", "destination"] as const

/** Message for where the packets go, and the router that it names. */
function outcomeOf({ route: { path, outcome }, source, algorithm, converged }: NetworkSnapshot) {
  const at = path[path.length - 1]
  if (outcome === "arrives" || outcome === "loops") return { id: outcome, at } as const
  if (algorithm === "distance-vector" && !converged) return { id: "unknown", at } as const
  return { id: at === source ? "none" : "noneFrom", at } as const
}

export default function RoutingLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("routing.lab")
  const common = useTranslations("common.lesson")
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
      outcome: (usesVectors ? distance < Infinity : steps[stepIndex].settled.includes(id)) ? "main" : undefined,
    }
  })

  const advancePacket = () => {
    if (playing) togglePlaying()
    act((current) => current.advancePacket())
  }

  const { id: outcome, at } = outcomeOf(snapshot)
  const selectedName = `${selected.a}–${selected.b}`

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("algorithmPanel")} className="p-4">
          <ModeSwitch
            label={t("algorithm")}
            options={ALGORITHMS.map((id) => ({ id, label: t(`algorithms.${id}`) }))}
            value={algorithm}
            onChange={(id) => act((current) => current.chooseAlgorithm(id))}
            className="mb-3 grid grid-cols-2 gap-1.5"
          />
          <dl className="mb-3 grid grid-cols-3 gap-x-4 gap-y-2 sm:flex sm:justify-between">
            <Figure label={t("hops")} value={arrives ? String(route.path.length - 1) : "–"} />
            <Figure label={t("cost")} value={arrives ? String(cost) : "∞"} />
            <Figure
              label={t(usesVectors ? "rounds" : "steps")}
              value={String(usesVectors ? rounds.length - 1 : steps.length)}
            />
            <Figure label={t("delivered")} value={String(snapshot.delivered)} />
            <Figure label={t("lost")} value={String(snapshot.lost)} />
            <Figure label={t("expired")} value={String(snapshot.expired)} />
          </dl>
          <div className="mb-2 flex min-h-7 items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">
              {usesVectors ? t("distanceTo", { router: destination }) : t("dijkstraFrom", { router: source })}
            </h2>
            {usesVectors ? (
              converged ? (
                <span className="text-sm text-done">{t("converged", { rounds: rounds.length - 1 })}</span>
              ) : (
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-1 text-sm underline"
                  onClick={() => act((current) => current.exchange())}
                >
                  {t("nextRound")}
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              )
            ) : (
              <div className="flex items-center gap-1 text-sm">
                <button
                  type="button"
                  aria-label={t("previousStep")}
                  className="step-button"
                  disabled={stepIndex === 0}
                  onClick={() => setStepChoice(stepIndex - 1)}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </button>
                <span className="tabular-nums">{t("stepOf", { step: stepIndex + 1, total: steps.length })}</span>
                <button
                  type="button"
                  aria-label={t("nextStep")}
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
            {t(usesVectors ? "vectorNote" : "stateNote")}
          </p>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={ROUTING_LEGEND.map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))}>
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

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" onClick={advancePacket}>
            <StepForward aria-hidden="true" className="size-4" />
            {t("advance")}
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
            {t("traceroute")}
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
            {common("restart")}
          </button>
        </div>
        {ENDS.map((end) => (
          <label key={end} className="control">
            {t(end)}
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
          {t("link")}
          <select value={selected.id} onChange={({ target }) => setSelectedId(target.value)}>
            {links.map(({ id, a, b }) => (
              <option key={id} value={id}>{`${a}–${b}`}</option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>{t.rich("costOf", { cost: selected.cost, ...TAGS })}</span>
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
          {t(selected.up ? "takeDown" : "bringBack", { link: selectedName })}
        </button>
        <SpeedSelect />
      </Panel>

      {trace ? (
        <Panel label={t("traceroute")}>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">{t("traceTitle", { source, destination })}</h2>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1 text-sm underline"
              onClick={() => act(({ traffic }) => traffic.closeTrace())}
            >
              <X aria-hidden="true" className="size-4" />
              {t("backToTables")}
            </button>
          </div>
          <TraceResult trace={trace} />
        </Panel>
      ) : (
        <Panel label={t("tables")}>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 className="font-display text-xl font-semibold">{t("whoToWhom")}</h2>
            <p className="text-sm text-ink-soft">
              {snapshot.lastEvent
                ? t(`events.${snapshot.lastEvent.kind}`, { at: snapshot.lastEvent.at })
                : t("nextHopOnly", { destination })}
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
                <span className="sr-only">{t("forwardsTo")}</span>
                {nextHops[id] ?? t("drops")}
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <p className="sr-only" aria-live="polite">
        {trace?.done ? t("traceDone") : t(`route.${outcome}`, { path: route.path.join(" → "), cost, at })}
      </p>
    </LabLayout>
  )
}
