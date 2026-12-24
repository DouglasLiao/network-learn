"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { ArrowRight, Check, PackageOpen, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { DEFECTS, LAYER_ORDER, LAYERS, SERVER } from "@/constants/arrival"
import { ARRIVAL_MODES, type ArrivalMode } from "@/constants/page-load"
import type { Mission } from "@/content/lessons"
import { accept, currentLayer, next, refuse, startDesk } from "@/engines/arrival/desk"
import { usePageLoad } from "@/hooks/usePageLoad"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { completeMission } from "@/lib/progress"

import HexDump from "./HexDump"
import { TimelineChart, TimelineControls, TimelineSteps } from "./TimelinePanels"

const ArrivalStage = dynamic(() => import("@/scenes/lessons/ArrivalStage"), { ssr: false })
const TimelineStage = dynamic(() => import("@/scenes/lessons/TimelineStage"), { ssr: false })

export default function ArrivalLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("arrival.lab")
  const common = useTranslations("common.lesson")
  const [mode, setMode] = useState<ArrivalMode>("inspection")
  const onTimeline = mode === "timeline"
  const load = usePageLoad(onTimeline)
  const reducedMotion = useReducedMotion()
  const [desk, setDesk] = useState(startDesk)
  const { number, defect, layers, verdict, solved, layersSolved, streak } = desk

  useEffect(() => {
    if (solved.includes("none")) completeMission("destino-entrega")
  }, [solved])

  const layer = currentLayer(desk)
  // After a mistake further down, the reader sees the layer where the problem was.
  const shown = verdict?.fault?.layer ?? layer

  let title = t("packet", { number, layer: t(`layers.${layer}`) })
  let detail = t("compare")
  if (verdict?.fault && defect !== "none") {
    title = t(`outcome.${verdict.correct ? "right" : "wrong"}`, {
      field: t(`fields.${verdict.fault.field.id}.name`),
      layer: t(`layers.${verdict.fault.layer}`),
    })
    detail = t(`consequences.${defect}`, { sequence: String(SERVER.nextSequence) })
  } else if (verdict) {
    title = t(`outcome.${verdict.correct ? "delivered" : "wasGood"}`)
    detail = t(`outcome.${verdict.correct ? "delivered" : "wasGood"}Detail`)
  }

  const legend = onTimeline
    ? [{ color: "packet" as const, label: t("message") }]
    : LAYER_ORDER.map((id) => ({ color: LAYERS[id].color, label: t(`layers.${id}`) }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        onTimeline ? (
          <Panel label={t("times")} className="p-4">
            <TimelineChart load={load} />
          </Panel>
        ) : (
          <Panel label={t("frameBytes")} className="p-4">
            <dl className="mb-3 flex gap-6">
              <Figure label={t("streak")} value={String(streak)} />
              <Figure label={t("solved")} value={t("ofTotal", { done: solved.length, total: DEFECTS.length })} />
              <Figure
                label={t("layersSolved")}
                value={t("ofTotal", { done: layersSolved.length, total: LAYER_ORDER.length })}
              />
            </dl>
            <HexDump desk={desk} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) =>
          onTimeline ? (
            <TimelineStage playback={load.playback} current={load.current} {...stage} />
          ) : (
            <ArrivalStage desk={desk} reducedMotion={reducedMotion} {...stage} />
          )
        }
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch
          label={t("experiment")}
          options={ARRIVAL_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
          value={mode}
          onChange={setMode}
        />
        {onTimeline && <TimelineControls load={load} />}
        <SpeedSelect />
      </Panel>

      {onTimeline ? (
        <Panel label={t("steps")}>
          <TimelineSteps load={load} />
        </Panel>
      ) : (
        <Panel label={t("inspection")}>
          <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
            <div aria-live="polite" className="min-h-16 min-w-0 flex-1 basis-80">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                {verdict?.correct && <Check aria-hidden="true" className="size-5 shrink-0 text-done" />}
                {verdict?.correct === false && (
                  <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-danger-soft" />
                )}
                {title}
              </h2>
              <p className="text-sm text-ink-soft">{detail}</p>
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
              {t(verdict ? "next" : "open")}
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-soft">
                <th scope="col" className="font-normal">
                  {t("table.field")}
                </th>
                <th scope="col" className="font-normal">
                  {t("table.value")}
                </th>
                <th scope="col" className="font-normal">
                  {t("table.reference")}
                </th>
                <th scope="col">
                  <span className="sr-only">{t("table.action")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {layers[shown].map(({ id, value, expected, ok }) => {
                const name = t(`fields.${id}.name`)
                const revealed = verdict !== null && !ok
                return (
                  <tr key={id} className={`border-t border-ink/15 ${revealed ? "bg-danger text-night" : ""}`}>
                    <th scope="row" className="py-1.5 pr-2 pl-1 text-left font-semibold">
                      {name}
                    </th>
                    <td className="pr-2 font-mono text-xs break-all">{value ?? t("table.absent")}</td>
                    <td className="pr-2 font-mono text-xs break-words">{t(`fields.${id}.reference`, { expected })}</td>
                    <td className="w-px py-1">
                      <button
                        type="button"
                        className="cursor-pointer border-2 border-current px-2 py-0.5 font-semibold aria-disabled:cursor-default aria-disabled:opacity-40"
                        aria-label={t("table.refuseBy", { field: name })}
                        aria-disabled={verdict !== null}
                        onClick={() => setDesk(refuse(desk, id))}
                      >
                        {t("table.refuse")}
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
