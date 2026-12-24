"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  FILTER_LEGEND,
  FILTER_PLACES,
  FILTER_RULES,
  FILTER_TESTS,
  RULE_ACTIONS,
  type FilterPlace,
  type RuleAction,
} from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { useIcmpFilter } from "@/hooks/useIcmpFilter"
import { completeMission } from "@/lib/progress"

import { describeTest, resultOf } from "./describe-filter"

const PingFlowStage = dynamic(() => import("@/scenes/lessons/PingFlowStage"), { ssr: false })

const LABELS = (Object.keys(FILTER_PLACES) as FilterPlace[]).map((id) => ({ id, text: FILTER_PLACES[id], settled: true }))

export default function FilterLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, state, next, run, setRule } = useIcmpFilter()
  const { stuck, contained, balanced } = state

  useEffect(() => {
    if (stuck) completeMission("ping-filtro-trava")
    if (contained) completeMission("ping-filtro-limite")
    if (balanced) completeMission("ping-filtro-equilibrio")
  }, [stuck, contained, balanced])

  const { title, detail } = current ?? describeTest(state)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Resultados" className="p-4">
          <table className="w-full text-sm">
            <caption className="mb-1 text-left font-display text-lg font-semibold">Com estas regras</caption>
            <tbody>
              {FILTER_TESTS.map(({ id, label }) => {
                const result = resultOf(id, state.reports)
                return (
                  <tr key={id} className="h-7 border-t border-ink/15">
                    <th scope="row" className="text-left font-normal text-ink-soft">
                      {label}
                    </th>
                    <td>{result?.text ?? "Sem teste"}</td>
                    <td className={`text-right font-semibold ${result?.good ? "text-layer-network" : "text-danger-soft"}`}>
                      {result && (result.good ? "Bom" : "Ruim")}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-ink-soft">Mudar uma regra apaga os resultados.</p>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={FILTER_LEGEND}>
        {(stage) => (
          <PingFlowStage layout="filter" labels={LABELS} flights={current?.flights} playback={playback} {...stage} />
        )}
      </LessonStage>

      <Panel label="Controles" className="space-y-3 p-3">
        {/* A test runs to the end under the rules that it started with. */}
        <fieldset disabled={playing} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <legend className="sr-only">Regras para o ICMP que chega de fora</legend>
          {FILTER_RULES.map(({ id, label, actions }) => (
            <label key={id} className="control">
              {label}
              <select value={next.policy[id]} onChange={({ target }) => setRule(id, target.value as RuleAction)}>
                {actions.map((action) => (
                  <option key={action} value={action}>
                    {RULE_ACTIONS[action]}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap items-end gap-3">
          <div role="group" aria-label="Testes" className="flex flex-wrap gap-1.5">
            {FILTER_TESTS.map(({ id, label }) => (
              <button key={id} type="button" className="button" aria-disabled={playing} onClick={() => run(id)}>
                {label}
              </button>
            ))}
          </div>
          <SpeedSelect />
        </div>
      </Panel>

      <Panel label="Teste">
        <div aria-live="polite" className="min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
      </Panel>
    </LabLayout>
  )
}
