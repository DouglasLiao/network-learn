"use client"

import { useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { ArrowRight } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  FAULTS,
  FAULTS_TO_SOLVE,
  PROBE_COLORS,
  ROUTER_ADDRESS,
  SITE,
  TESTS,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import type { Result } from "@/engines/wifi/diagnosis"
import { useDiagnosis } from "@/hooks/useDiagnosis"
import { completeMission } from "@/lib/progress"

import { printResult, readResult } from "./describe-diagnosis"

const DiagnosisStage = dynamic(() => import("@/scenes/lessons/DiagnosisStage"), { ssr: false })

const TONES = ["question", "answer", "lost"] as const

/** Commands and what they printed, in the order in which they ran. */
function Terminal({ results }: { results: readonly Result[] }) {
  const t = useTranslations("wifi-diagnosis.lab")
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [results.length])

  return (
    // Focusable, so that the keyboard can scroll it.
    <ol
      ref={listRef}
      tabIndex={0}
      aria-label={t("results")}
      className="h-28 overflow-y-auto bg-night p-2 font-mono text-xs"
    >
      {results.length === 0 && <li className="text-ink-muted">{t("none")}</li>}
      {results.map((result) => {
        const { id: line, values } = printResult(result)
        return (
          <li key={result.test} className="mb-1">
            <span className="text-ink-muted">&gt; {TESTS.find(({ id }) => id === result.test)?.command}</span>
            <br />
            {t(`output.${line}`, values)}
          </li>
        )
      })}
    </ol>
  )
}

export default function DiagnosisLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("wifi-diagnosis.lab")
  const shared = useTranslations("wifi-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, verdict, solved, proven, quick, results, test, accuse, next } = useDiagnosis()

  useEffect(() => {
    if (proven.length > 0) completeMission("wifi-prova")
    if (quick) completeMission("wifi-dois-testes")
    if (proven.length >= FAULTS_TO_SOLVE) completeMission("wifi-tres-defeitos")
  }, [proven, quick])

  const last = results.at(-1)
  let title = t("events.start")
  let detail = t("events.startDetail")
  if (verdict?.right) {
    title = t(`events.${verdict.proven ? "proven" : "guessed"}`, { fault: t(`faults.${verdict.guess}`) })
    detail = verdict.proven ? t(`fixes.${verdict.guess}`) : t("events.guessedDetail")
  } else if (current) {
    title = t(`events.${current.tone}`)
    detail = t("events.underway")
  } else if (verdict) {
    title = t("events.wrong", { fault: t(`faults.${verdict.guess}`) })
    detail = t(`events.${verdict.clue.seen ? "wrongSeen" : "wrongUnseen"}`, { test: t(`tests.${verdict.clue.test}`) })
  } else if (last) {
    title = t(`tests.${last.test}`)
    detail = t(`readings.${readResult(last)}`, { router: ROUTER_ADDRESS })
  }

  const labels = [
    { id: "laptop", text: shared("you") },
    { id: "router", text: t("routerAt", { address: ROUTER_ADDRESS }) },
    { id: "provider", text: t("places.provider") },
    { id: "outside", text: t("places.outside") },
    { id: "site", text: SITE.name },
  ].map((label) => ({ ...label, settled: !current || label.id === current.from || label.id === current.to }))
  const busy = playing || solved

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("suspects")} className="p-4">
          <h2 className="mb-2 font-display text-lg font-semibold">{t("which")}</h2>
          <div className="grid grid-cols-2 gap-1.5">
            {FAULTS.map((id) => (
              <button
                key={id}
                type="button"
                className={`button text-sm ${solved && verdict?.guess === id ? "button-primary" : ""}`}
                aria-disabled={busy}
                onClick={() => accuse(id)}
              >
                {t(`faults.${id}`)}
              </button>
            ))}
          </div>
          <dl className="mt-3 flex gap-6">
            <Figure label={t("testsRun")} value={String(results.length)} />
            <Figure label={t("faultsProven")} value={t("ofTotal", { done: proven.length, total: FAULTS.length })} />
          </dl>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TONES.map((id) => ({ color: PROBE_COLORS[id], label: t(`legend.${id}`) }))}>
        {(stage) => (
          <DiagnosisStage
            labels={labels}
            playback={playback}
            current={current && { from: current.from, to: current.to, color: PROBE_COLORS[current.tone] }}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-1.5 p-3">
        {TESTS.map(({ id }) => (
          <button key={id} type="button" className="button" aria-disabled={busy} onClick={() => test(id)}>
            {t(`tests.${id}`)}
          </button>
        ))}
        <button type="button" className="button button-primary" aria-disabled={playing || !solved} onClick={() => solved && next()}>
          {t("next")}
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("diagnosis")} className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-20">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <Terminal results={results} />
      </Panel>
    </LabLayout>
  )
}
