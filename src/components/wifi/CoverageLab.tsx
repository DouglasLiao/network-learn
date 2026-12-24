"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { BANDS, CHANNELS, COVERAGE_LEGEND, FAST_RATE, FLOOR, NEIGHBOR_CHANNEL } from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { roomAt } from "@/engines/wifi/coverage"
import { useCoverage } from "@/hooks/useCoverage"
import { completeMission } from "@/lib/progress"

import { BandTable, ModulationLadder, SpectrumChart } from "./CoveragePanels"
import { describeCoverage } from "./describe-coverage"

const CoverageStage = dynamic(() => import("@/scenes/lessons/CoverageStage"), { ssr: false })

const MOVES = [
  { key: "column", label: "Da sala ao quintal", max: FLOOR.columns - 1 },
  { key: "row", label: "Do fundo à frente", max: FLOOR.rows - 1 },
] as const

export default function CoverageLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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

  const { title, detail } = describeCoverage(reading, roomAt(settings))
  const labels = [
    { id: "router", text: "Roteador", settled: true },
    { id: "neighbor", text: `Vizinho, canal ${NEIGHBOR_CHANNEL}`, settled: low },
    {
      id: "laptop",
      text: reading.modulation ? `Você: ${Math.round(reading.yours)} Mb/s` : "Você: sem ligação",
      settled: true,
      outcome: reading.modulation ? undefined : "delivered-corrupted",
    },
  ]

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Comparação" className="p-4">
          <BandTable choices={choices} band={band} />
          <SpectrumChart channel={low ? channel : null} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={COVERAGE_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label="Faixa" options={BANDS} value={band} onChange={(id) => configure({ band: id })} />
        <label className="control">
          <span>
            Canal: <strong>{low ? channel : "livre"}</strong>
          </span>
          <input
            type="range"
            min={CHANNELS.min}
            max={CHANNELS.max}
            disabled={!low}
            value={channel}
            onChange={({ target }) => configure({ channel: target.valueAsNumber })}
          />
        </label>
        {MOVES.map(({ key, label, max }) => (
          <label key={key} className="control">
            <span>
              {label}: <strong>{settings[key]} m</strong>
            </span>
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

      <Panel label="Sinal">
        <div className="mb-2 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-14 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <dl className="flex gap-6">
            <Figure label="Sobra do ruído, em dB" value={String(Math.round(reading.snr))} />
            <Figure label="Para você, em Mb/s" value={String(Math.round(reading.yours))} />
          </dl>
        </div>
        <ModulationLadder modulation={reading.modulation} />
      </Panel>
    </LabLayout>
  )
}
