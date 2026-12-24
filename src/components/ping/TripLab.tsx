"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { TRIP_DISTANCES, TRIP_LEGEND, TRIP_MEDIA, TRIP_RATES, TRIP_SIZES } from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { bitsAt, discoveriesOf } from "@/engines/ping/trip"
import { usePingTrip } from "@/hooks/usePingTrip"
import { useTripFormat } from "@/hooks/useTripFormat"
import { completeMission } from "@/lib/progress"

import TripEvent from "./TripEvent"
import { TripBar, TripTable } from "./TripPanels"

const PingTripStage = dynamic(() => import("@/scenes/lessons/PingTripStage"), { ssr: false })

export default function TripLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("ping-trip.lab")
  const shared = useTranslations("ping-shared.lab")
  const common = useTranslations("common.lesson")
  const format = useTripFormat()
  const { settings, trip, clock, now, phase, runs, send, configure } = usePingTrip()
  const playing = phase === "playing"

  useEffect(() => {
    const { uselessRate, slowToSend, farAndFast } = discoveriesOf(runs)
    if (uselessRate) completeMission("ping-tempo-taxa")
    if (slowToSend) completeMission("ping-tempo-saida")
    if (farAndFast) completeMission("ping-tempo-continente")
  }, [runs])

  const bits = playing ? bitsAt(trip, now) : null
  const choices = [
    { key: "distance", options: TRIP_DISTANCES.map((km) => ({ value: km, label: format.length(km) })) },
    { key: "rate", options: TRIP_RATES.map(({ rate, label }) => ({ value: rate, label })) },
    { key: "size", options: TRIP_SIZES.map((size) => ({ value: size, label: t("bytes", { size }) })) },
  ] as const

  const labels = [
    { id: "client", text: t("places.client"), settled: true },
    { id: "server", text: t("places.server"), settled: true },
    {
      id: "way",
      text: t(settings.medium === "fiber" ? "way.fiber" : "way.satellite", { length: format.length(trip.length) }),
      settled: false,
    },
  ]

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("measurements")} className="p-4">
          <TripBar trip={trip} />
          <TripTable runs={runs} />
        </Panel>
      }
    >
      <LessonStage
        missions={missions}
        legend={TRIP_LEGEND.map(({ color, id }) => ({ color, label: t(`legend.${id}`) }))}
      >
        {(stage) => (
          <PingTripStage labels={labels} medium={settings.medium} trip={trip} clock={clock} playing={playing} {...stage} />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A ping keeps the settings that it left with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("medium")}
            options={TRIP_MEDIA.map((id) => ({ id, label: t(`media.${id}`) }))}
            value={settings.medium}
            onChange={(medium) => configure({ medium })}
          />
          {choices.map(({ key, options }) => (
            <label key={key} className="control">
              {t(key)}
              <select value={settings[key]} onChange={({ target }) => configure({ [key]: Number(target.value) })}>
                {options.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={send}>
          <Send aria-hidden="true" className="size-4" />
          {shared("sendPing")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("time")} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 p-3">
        <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
          <TripEvent settings={settings} trip={trip} bits={bits} finished={phase === "finished"} />
        </div>
        <dl className="min-w-32">
          <Figure label={t("clock")} value={phase === "ready" ? "–" : format.time(now)} />
        </dl>
      </Panel>
    </LabLayout>
  )
}
