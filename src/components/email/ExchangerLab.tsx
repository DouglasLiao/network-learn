"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Cable, FileX, Hourglass, Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  EXCHANGERS,
  MAIL_COLORS,
  RETRY,
  ROUTE_BATCHES,
  ROUTE_LEGEND,
  ROUTE_PLACES,
  ROUTE_QUEUE_LIMIT,
  type ExchangerId,
  type RoutePlace,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import type { RouteStep } from "@/engines/email/exchangers"
import { useExchangers } from "@/hooks/useExchangers"
import { completeMission } from "@/lib/progress"

import { describeRoute, receivedBy } from "./describe-route"
import RecordTable from "./RecordTable"

const ExchangerStage = dynamic(() => import("@/scenes/lessons/ExchangerStage"), { ssr: false })

const HOSTS = Object.keys(EXCHANGERS) as ExchangerId[]
const isHost = (place: RoutePlace): place is ExchangerId => place in EXCHANGERS

export default function ExchangerLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("email-route.lab")
  const shared = useTranslations("email-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, said, route, deliver, configure } = useExchangers()
  const { published, up, cable, queue, delivered, droppedPackets } = route

  useEffect(() => {
    if (delivered.some(({ fallback }) => fallback)) completeMission("email-reserva")
    if (new Set(delivered.flatMap(({ drawn, host }) => (drawn ? host : []))).size > 1) completeMission("email-empate")
    if (delivered.some(({ host }) => host === "site")) completeMission("email-sem-mx")
  }, [delivered])

  const nameOf = (place: RoutePlace) => (isHost(place) ? EXCHANGERS[place].short : shared(`places.${place}`))
  const textOf = ({ line, values }: RouteStep) => t(`lines.${line}.text`, values)
  const labels = ROUTE_PLACES.map((id) => {
    if (id === "outbox") return { id, text: shared("queued", { place: nameOf(id), count: queue }), settled: true }
    if (!isHost(id)) return { id, text: nameOf(id), settled: current?.from === id || current?.to === id }
    return {
      id,
      text: up[id] ? nameOf(id) : t("hostDown", { host: nameOf(id) }),
      settled: true,
      outcome: up[id] ? undefined : "delivered-corrupted",
    }
  })
  const { id: status, values } = describeRoute(route, said.length > 0)
  const title = current ? `${nameOf(current.from)}: ${textOf(current)}` : t(`status.${status}.title`, values)
  const detail = current ? t(`lines.${current.line}.detail`, current.values) : t(`status.${status}.detail`, values)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("transcript")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={t("droppedPackets")} value={String(droppedPackets)} />
            <Figure label={t("inQueue")} value={String(queue)} />
            <Figure label={t("delivered")} value={String(delivered.length)} />
          </dl>
          <Transcript
            lines={said.map((step) => ({ speaker: nameOf(step.from), text: textOf(step), color: MAIL_COLORS[step.tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={ROUTE_LEGEND.map(({ id, color }) => ({ color, label: shared(`legend.${id}`) }))}>
        {(stage) => (
          <ExchangerStage
            labels={labels}
            piles={[
              { at: "outbox", letters: Array.from({ length: queue }, () => undefined) },
              ...HOSTS.map((at) => ({ at, letters: Array.from({ length: receivedBy(route, at) }, () => undefined) })),
            ]}
            cable={cable}
            off={HOSTS.filter((id) => !up[id])}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {ROUTE_BATCHES.map((count, i) => (
          <button
            key={count}
            type="button"
            className={`button ${i === 0 ? "button-primary" : ""}`}
            aria-disabled={playing || queue + count > ROUTE_QUEUE_LIMIT}
            onClick={() => queue + count <= ROUTE_QUEUE_LIMIT && deliver(count)}
          >
            <Send aria-hidden="true" className="size-4" />
            {t("send", { count })}
          </button>
        ))}
        <button type="button" className="button" aria-disabled={playing || queue === 0} onClick={() => deliver(0)}>
          <Hourglass aria-hidden="true" className="size-4" />
          {t("wait", { minutes: RETRY.first })}
        </button>
        <button
          type="button"
          className={`button ${cable ? "" : "button-danger"}`}
          aria-disabled={playing}
          onClick={() => configure({ cable: !cable })}
        >
          <Cable aria-hidden="true" className="size-4" />
          {t(cable ? "cutCable" : "fixCable")}
        </button>
        <button
          type="button"
          className={`button ${published ? "" : "button-danger"}`}
          aria-disabled={playing}
          onClick={() => configure({ published: !published })}
        >
          <FileX aria-hidden="true" className="size-4" />
          {t(published ? "deleteMx" : "publishMx")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("records")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <RecordTable
          route={route}
          disabled={playing}
          onPreference={(id, value) => configure({ preference: { ...route.preference, [id]: value } })}
          onToggle={(id) => configure({ up: { ...up, [id]: !up[id] } })}
        />
      </Panel>
    </LabLayout>
  )
}
