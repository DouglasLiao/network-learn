"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowRight, Check, PackageOpen, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { ARRIVAL_LEGEND, DEFECTS, LAYER_ORDER, LAYERS } from "@/constants/arrival"
import { ARRIVAL_MODES, TIMELINE_LEGEND, type ArrivalMode } from "@/constants/page-load"
import type { Mission } from "@/content/lessons"
import { accept, currentLayer, next, refuse, startDesk } from "@/engines/arrival/desk"
import { usePageLoad } from "@/hooks/usePageLoad"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { completeMission } from "@/lib/progress"

import { describeOutcome } from "./describe-outcome"
import HexDump from "./HexDump"
import { TimelineChart, TimelineControls, TimelineSteps } from "./TimelinePanels"

const ArrivalStage = dynamic(() => import("@/scenes/lessons/ArrivalStage"), { ssr: false })
const TimelineStage = dynamic(() => import("@/scenes/lessons/TimelineStage"), { ssr: false })

export default function ArrivalLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const [mode, setMode] = useState<ArrivalMode>("inspection")
  const onTimeline = mode === "timeline"
  const load = usePageLoad(onTimeline)
  const reducedMotion = useReducedMotion()
  const [desk, setDesk] = useState(startDesk)
  const { number, layers, verdict, solved, layersSolved, streak } = desk

  useEffect(() => {
    if (solved.includes("none")) completeMission("destino-entrega")
  }, [solved])

  const layer = currentLayer(desk)
  const outcome = describeOutcome(desk)
  // After a mistake further down, the reader sees the layer where the problem was.
  const shown = verdict?.fault?.layer ?? layer

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        onTimeline ? (
          <Panel label="Tempos" className="p-4">
            <TimelineChart load={load} />
          </Panel>
        ) : (
          <Panel label="Bytes do quadro" className="p-4">
            <dl className="mb-3 flex gap-6">
              <Figure label="Acertos seguidos" value={String(streak)} />
              <Figure label="Situações resolvidas" value={`${solved.length} de ${DEFECTS.length}`} />
              <Figure label="Camadas" value={`${layersSolved.length} de ${LAYER_ORDER.length}`} />
            </dl>
            <HexDump desk={desk} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={onTimeline ? TIMELINE_LEGEND : ARRIVAL_LEGEND}>
        {(stage) =>
          onTimeline ? (
            <TimelineStage playback={load.playback} current={load.current} {...stage} />
          ) : (
            <ArrivalStage desk={desk} reducedMotion={reducedMotion} {...stage} />
          )
        }
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label="Experimento" options={ARRIVAL_MODES} value={mode} onChange={setMode} />
        {onTimeline && <TimelineControls load={load} />}
        <SpeedSelect />
      </Panel>

      {onTimeline ? (
        <Panel label="Etapas">
          <TimelineSteps load={load} />
        </Panel>
      ) : (
        <Panel label="Inspeção">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
            <div aria-live="polite" className="min-h-16 min-w-0 flex-1 basis-80">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                {verdict?.correct && <Check aria-hidden="true" className="size-5 shrink-0 text-done" />}
                {verdict?.correct === false && (
                  <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-danger-soft" />
                )}
                {outcome?.title ?? `Pacote ${number}, camada de ${LAYERS[layer].name}`}
              </h2>
              <p className="text-sm text-ink-soft">
                {outcome?.detail ?? "Compare o pacote com o que o servidor sabe. Um campo errado basta para recusar."}
              </p>
            </div>
            {/* One button for both steps, so that keyboard focus stays in place. */}
            <button
              type="button"
              className="button button-primary"
              onClick={() => setDesk(verdict ? next(desk) : accept(desk))}
            >
              {verdict ? (
                <ArrowRight aria-hidden="true" className="size-4" />
              ) : (
                <PackageOpen aria-hidden="true" className="size-4" />
              )}
              {verdict ? "Próximo pacote" : "Tudo confere, abrir"}
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-soft">
                <th scope="col" className="font-normal">
                  Campo
                </th>
                <th scope="col" className="font-normal">
                  No pacote
                </th>
                <th scope="col" className="font-normal">
                  O que o servidor sabe
                </th>
                <th scope="col">
                  <span className="sr-only">Ação</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {layers[shown].map(({ id, name, value, reference, ok }) => {
                const revealed = verdict !== null && !ok
                return (
                  <tr key={id} className={`border-t border-ink/15 ${revealed ? "bg-danger text-night" : ""}`}>
                    <th scope="row" className="py-1.5 pr-2 pl-1 text-left font-semibold">
                      {name}
                    </th>
                    <td className="pr-2 font-mono text-xs break-all">{value}</td>
                    <td className="pr-2 font-mono text-xs break-words">{reference}</td>
                    <td className="w-px py-1">
                      <button
                        type="button"
                        className="cursor-pointer border-2 border-current px-2 py-0.5 font-semibold aria-disabled:cursor-default aria-disabled:opacity-40"
                        aria-label={`Recusar por ${name}`}
                        aria-disabled={verdict !== null}
                        onClick={() => setDesk(refuse(desk, id))}
                      >
                        Recusar
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Panel>
      )}
    </LabLayout>
  )
}
