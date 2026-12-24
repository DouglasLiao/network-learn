"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Play } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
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
import { describeDelivery } from "./describe-copies"

const CopiesStage = dynamic(() => import("@/scenes/lessons/CopiesStage"), { ssr: false })

const OUTCOMES = { ready: undefined, full: "ignored", down: "delivered-corrupted" }

export default function CopiesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("video-copies.lab")
  const shared = useTranslations("video-shared.lab")
  const common = useTranslations("common.lesson")
  const { request, clock, copies, delivery, running, now, history, configure, setHealth, watch } = useCopies()
  const { film, resolver, health } = request
  const place = RESOLVERS.find(({ id }) => id === resolver)?.place ?? "city"

  useEffect(() => {
    if (history.some(({ hit, server }) => hit && server !== "origin")) completeMission("video-rede-copia")
    if (history.some(({ again }) => again)) completeMission("video-rede-descarte")
    if (history.some(({ detour }) => detour)) completeMission("video-rede-longe")
  }, [history])

  const labels = [
    { id: "viewer", text: t("places.viewer"), settled: true },
    { id: "resolver", text: t("places.resolver"), settled: true },
    { id: "dns", text: t("places.dns"), settled: true },
    { id: "origin", text: t("places.origin"), settled: true },
    ...COPY_SERVERS.flatMap((id) => {
      const trouble = health[id] !== "ready"
      return [
        { id, text: t(`places.${id}`), settled: true },
        {
          id: `${id}-health`,
          text: trouble ? t(`healths.${health[id]}`) : "",
          outcome: OUTCOMES[health[id]],
          visible: trouble,
          settled: true,
        },
      ]
    }),
  ]
  const legend = [
    { color: "packet" as const, label: t("message") },
    ...FILMS.map(({ id, color }) => ({ color, label: shared(`films.${id}`) })),
  ]
  const current = running && delivery ? stepAt(delivery, now) : null
  let title = t("start.title")
  let detail = t("start.detail")
  if (current) {
    title = t(`steps.${current.step.kind}.title`)
    detail = t(`steps.${current.step.kind}.detail`)
  } else if (delivery) {
    title = t(`from.${delivery.server}`)
    detail = t(`lessons.${describeDelivery(delivery, health)}`, {
      film: shared(`films.${delivery.film}`),
      evicted: delivery.evicted ? shared(`films.${delivery.evicted}`) : "",
    })
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("servers")} className="p-4">
          <CopyTables copies={copies} history={history} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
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

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A request keeps the settings that it started with. */}
        <fieldset disabled={running} className="contents">
          <label className="control">
            <span>{t("film")}</span>
            <select value={film} onChange={({ target }) => configure({ film: target.value as FilmId })}>
              {FILMS.map(({ id }) => (
                <option key={id} value={id}>
                  {shared(`films.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("resolver")}</span>
            <select value={resolver} onChange={({ target }) => configure({ resolver: target.value as ResolverId })}>
              {RESOLVERS.map(({ id }) => (
                <option key={id} value={id}>
                  {t(`resolvers.${id}`)}
                </option>
              ))}
            </select>
          </label>
          {COPY_SERVERS.map((id) => (
            <label key={id} className="control">
              <span>{t(`places.${id}`)}</span>
              <select value={health[id]} onChange={({ target }) => setHealth(id, target.value as Health)}>
                {HEALTHS.map((option) => (
                  <option key={option} value={option}>
                    {t(`healths.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={running} onClick={watch}>
          <Play aria-hidden="true" className="size-4" />
          {t("watch")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("request")}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label={t("untilStart")} value={delivery ? `${Math.round(current?.time ?? delivery.total)} ms` : "–"} />
            <Figure
              label={t("originFetches")}
              value={String(history.filter(({ hit, server }) => !hit || server === "origin").length)}
            />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
