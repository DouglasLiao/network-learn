"use client"

import { useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { ArrowRight } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  DIAGNOSIS_LEGEND,
  DIAGNOSIS_PLACES,
  FAULTS,
  FAULTS_TO_SOLVE,
  ROUTER_ADDRESS,
  TESTS,
  type DiagnosisPlace,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import type { Result } from "@/engines/wifi/diagnosis"
import { useDiagnosis } from "@/hooks/useDiagnosis"
import { completeMission } from "@/lib/progress"

import { describeDiagnosis, printResult } from "./describe-diagnosis"

const DiagnosisStage = dynamic(() => import("@/scenes/lessons/DiagnosisStage"), { ssr: false })

const PLACES = Object.keys(DIAGNOSIS_PLACES) as DiagnosisPlace[]
const PROBE_COLORS = { question: "packet", answer: "layer-network", lost: "danger" } as const

/** Commands and what they printed, in the order in which they ran. */
function Terminal({ results }: { results: readonly Result[] }) {
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [results.length])

  return (
    // Focusable, so that the keyboard can scroll it.
    <ol
      ref={listRef}
      tabIndex={0}
      aria-label="Resultados dos testes"
      className="h-28 overflow-y-auto bg-night p-2 font-mono text-xs"
    >
      {results.length === 0 && <li className="text-ink-muted">Nenhum teste ainda.</li>}
      {results.map((result) => (
        <li key={result.test} className="mb-1">
          <span className="text-ink-muted">&gt; {TESTS.find(({ id }) => id === result.test)?.command}</span>
          <br />
          {printResult(result)}
        </li>
      ))}
    </ol>
  )
}

export default function DiagnosisLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, verdict, solved, proven, quick, results, test, accuse, next } = useDiagnosis()

  useEffect(() => {
    if (proven.length > 0) completeMission("wifi-prova")
    if (quick) completeMission("wifi-dois-testes")
    if (proven.length >= FAULTS_TO_SOLVE) completeMission("wifi-tres-defeitos")
  }, [proven, quick])

  const { title, detail } = describeDiagnosis({ current, verdict, last: results.at(-1) })
  const labels = PLACES.map((id) => ({
    id,
    text: id === "router" ? `${DIAGNOSIS_PLACES[id]}, ${ROUTER_ADDRESS}` : DIAGNOSIS_PLACES[id],
    settled: !current || id === current.from || id === current.to,
  }))
  const busy = playing || solved

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Suspeitos" className="p-4">
          <h2 className="mb-2 font-display text-lg font-semibold">Qual é o defeito?</h2>
          <div className="grid grid-cols-2 gap-1.5">
            {FAULTS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`button text-sm ${solved && verdict?.guess === id ? "button-primary" : ""}`}
                aria-disabled={busy}
                onClick={() => accuse(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <dl className="mt-3 flex gap-6">
            <Figure label="Testes feitos" value={String(results.length)} />
            <Figure label="Defeitos provados" value={`${proven.length} de ${FAULTS.length}`} />
          </dl>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={DIAGNOSIS_LEGEND}>
        {(stage) => (
          <DiagnosisStage
            labels={labels}
            playback={playback}
            current={current && { from: current.from, to: current.to, color: PROBE_COLORS[current.tone] }}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-1.5 p-3">
        {TESTS.map(({ id, label }) => (
          <button key={id} type="button" className="button" aria-disabled={busy} onClick={() => test(id)}>
            {label}
          </button>
        ))}
        <button type="button" className="button button-primary" aria-disabled={playing || !solved} onClick={() => solved && next()}>
          Outro defeito
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Diagnóstico" className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-20">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <Terminal results={results} />
      </Panel>
    </LabLayout>
  )
}
