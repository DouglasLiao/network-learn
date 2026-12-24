"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import type { LegendItem } from "@/constants/colors"
import { BANDS, CHANNELS, FAST_RATE, FLOOR, MODULATION_COLORS, NEIGHBOR_CHANNEL, NO_LINK_COLOR } from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { roomAt } from "@/engines/wifi/coverage"
import { useCoverage } from "@/hooks/useCoverage"
import { useDecimal } from "@/hooks/useDecimal"
import { completeMission } from "@/lib/progress"

import { BandTable, ModulationLadder, SpectrumChart } from "./CoveragePanels"
import { describeCoverage } from "./describe-coverage"

const CoverageStage = dynamic(() => import("@/scenes/lessons/CoverageStage"), { ssr: false })

const MOVES = [
  { key: "column", max: FLOOR.columns - 1 },
  { key: "row", max: FLOOR.rows - 1 },
] as const
/** The names of the modulations are the same in every language. */
const COLORS = Object.entries(MODULATION_COLORS).map(([label, color]) => ({ label, color }))

export default function CoverageLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("wifi-coverage.lab")
  const shared = useTranslations("wifi-shared.lab")
  const common = useTranslations("common.lesson")
  const decimal = useDecimal()
  const { settings, impacts, reading, readings, choices, configure } = useCoverage()
  const { band, channel } = settings
  const low = band === "2.4"
  const beatsFive = low && reading.yours > (choices.find(({ id }) => id === "5")?.reading.yours ?? 0)
  const fastBehindWall = reading.walls > 0 && reading.yours >= FAST_RATE
  const compared = impacts.includes("turns") && impacts.includes("noise") && impacts.includes("away")

  useEffect(() => {
    if (beatsFive) completeMission("wifi-longe")
    if (fastBehindWall) completeMission("wifi-perto")
    if (compared) completeMission("wifi-canal")
  }, [beatsFive, fastBehindWall, compared])

  const { title, detail } = describeCoverage(reading)
  const legend: readonly LegendItem[] = [...COLORS, { color: NO_LINK_COLOR, label: t("off") }]
  const bands = BANDS.map(({ id }) => ({ id, label: `${decimal(Number(id))} GHz` }))
  const labels = [
    { id: "router", text: shared("router"), settled: true },
    { id: "neighbor", text: t("stage.neighbor", { channel: NEIGHBOR_CHANNEL }), settled: low },
    {
      id: "laptop",
      text: reading.modulation ? t("stage.rate", { rate: String(Math.round(reading.yours)) }) : t("stage.off"),
      settled: true,
      outcome: reading.modulation ? undefined : "delivered-corrupted",
    },
  ]

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("comparison")} className="p-4">
          <BandTable choices={choices} band={band} />
          <SpectrumChart channel={low ? channel : null} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => (
          <CoverageStage
            labels={labels}
            readings={readings}
            cell={settings}
            reading={reading}
            neighbor={low}
            onPick={configure}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label={t("band")} options={bands} value={band} onChange={(id) => configure({ band: id })} />
        <label className="control">
          <span>{t.rich("channel", { ...TAGS, channel: low ? channel : t("freeChannel") })}</span>
          <input
            type="range"
            min={CHANNELS.min}
            max={CHANNELS.max}
            disabled={!low}
            value={channel}
            onChange={({ target }) => configure({ channel: target.valueAsNumber })}
          />
        </label>
        {MOVES.map(({ key, max }) => (
          <label key={key} className="control">
            <span>{t.rich(`moves.${key}`, { ...TAGS, meters: settings[key] })}</span>
            <input
              type="range"
              min={0}
              max={max}
              value={settings[key]}
              onChange={({ target }) => configure({ [key]: target.valueAsNumber })}
            />
          </label>
        ))}
        <SpeedSelect />
      </Panel>

      <Panel label={t("signal")}>
        <div className="mb-2 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">
              {t(title, {
                room: t(`rooms.${roomAt(settings)}`),
                walls: reading.walls,
                modulation: reading.modulation?.name ?? "",
                bits: reading.modulation?.bits ?? 0,
              })}
            </h2>
            <p className="text-sm text-ink-soft">{t(`details.${detail}`)}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label={t("figures.snr")} value={String(Math.round(reading.snr))} />
            <Figure label={t("figures.rate")} value={String(Math.round(reading.yours))} />
          </dl>
        </div>
        <ModulationLadder modulation={reading.modulation} />
      </Panel>
    </LabLayout>
  )
}
