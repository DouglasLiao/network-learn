"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { FILTER_LEGEND, FILTER_PLACES, FILTER_RULES, FILTER_TESTS, type RuleAction } from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { useIcmpFilter } from "@/hooks/useIcmpFilter"
import { completeMission } from "@/lib/progress"

import FilterEvent from "./FilterEvent"
import FilterResults from "./FilterResults"

const PingFlowStage = dynamic(() => import("@/scenes/lessons/PingFlowStage"), { ssr: false })

export default function FilterLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("ping-filter.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, state, next, run, setRule } = useIcmpFilter()
  const { stuck, contained, balanced } = state

  useEffect(() => {
    if (stuck) completeMission("ping-filtro-trava")
    if (contained) completeMission("ping-filtro-limite")
    if (balanced) completeMission("ping-filtro-equilibrio")
  }, [stuck, contained, balanced])

  const labels = FILTER_PLACES.map((id) => ({ id, text: t(`places.${id}`), settled: true }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("results.label")} className="p-4">
          <FilterResults reports={state.reports} />
        </Panel>
      }
    >
      <LessonStage
        missions={missions}
        legend={FILTER_LEGEND.map(({ color, id }) => ({ color, label: t(`legend.${id}`) }))}
      >
        {(stage) => (
          <PingFlowStage layout="filter" labels={labels} flights={current?.flights} playback={playback} {...stage} />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="space-y-3 p-3">
        {/* A test runs to the end under the rules that it started with. */}
        <fieldset disabled={playing} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <legend className="sr-only">{t("rules.legend")}</legend>
          {FILTER_RULES.map(({ id, actions }) => (
            <label key={id} className="control">
              {t(`rules.${id}`)}
              <select value={next.policy[id]} onChange={({ target }) => setRule(id, target.value as RuleAction)}>
                {actions.map((action) => (
                  <option key={action} value={action}>
                    {t(`actions.${action}`)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap items-end gap-3">
          <div role="group" aria-label={t("tests.label")} className="flex flex-wrap gap-1.5">
            {FILTER_TESTS.map((id) => (
              <button key={id} type="button" className="button" aria-disabled={playing} onClick={() => run(id)}>
                {t(`tests.${id}`)}
              </button>
            ))}
          </div>
          <SpeedSelect />
        </div>
      </Panel>

      <Panel label={t("test")}>
        <div aria-live="polite" className="min-h-14">
          <FilterEvent current={current} state={state} />
        </div>
      </Panel>
    </LabLayout>
  )
}
