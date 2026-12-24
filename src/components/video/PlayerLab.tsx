"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { LEVELS, NETWORKS, PLAYER_LEGEND, SKIP_TIME, WASTE_GOAL } from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { usePlayer } from "@/hooks/usePlayer"
import { completeMission } from "@/lib/progress"

import BufferChart from "./BufferChart"
import { describePlayer, formatNumber } from "./describe-player"
import PartStrip from "./PartStrip"

const PlayerStage = dynamic(() => import("@/scenes/lessons/PlayerStage"), { ssr: false })

const AUTO = "auto"

export default function PlayerLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { player, snapshot, running, toggle, restart, setNetwork, setQuality, skip } = usePlayer()
  const { phase, time, network, quality, position, stored, measured, stalls, discarded, parts, canSkip } = snapshot
  const smooth = phase === "ended" && stalls === 0 && snapshot.onlyAuto && snapshot.recovered

  useEffect(() => {
    if (stalls > 0) completeMission("video-trava")
    if (smooth) completeMission("video-adapta")
    if (discarded >= WASTE_GOAL) completeMission("video-pulo")
  }, [stalls, smooth, discarded])

  const labels = [
    { id: "server", text: "Servidor", settled: true },
    {
      id: "tv",
      text: phase === "stalled" ? "Travou" : "Sua TV",
      settled: true,
      outcome: phase === "stalled" ? ("delivered-corrupted" as const) : undefined,
    },
    { id: "shelf", text: `${Math.round(stored)} s guardados`, settled: true },
  ]
  const { title, detail } = describePlayer(snapshot)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Paradas" value={String(stalls)} />
            <Figure label="Mb/s medidos" value={measured === null ? "–" : formatNumber(measured)} />
            <Figure label="Jogados fora" value={`${Math.round(discarded)} s`} />
          </dl>
          <BufferChart history={snapshot.history} stalls={stalls} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={PLAYER_LEGEND}>
        {(stage) => <PlayerStage labels={labels} player={player} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          <span>Rede</span>
          <select value={network} onChange={({ target }) => setNetwork(Number(target.value))}>
            {NETWORKS.map(({ rate, label }) => (
              <option key={rate} value={rate}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>Qualidade</span>
          <select
            value={quality}
            onChange={({ target }) => setQuality(target.value === AUTO ? AUTO : Number(target.value))}
          >
            <option value={AUTO}>Automática</option>
            {LEVELS.map(({ name, rate }, level) => (
              <option key={name} value={level}>
                {name}, {rate} Mb/s
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Vídeo" className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" onClick={toggle}>
            {running ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            {running ? "Pausar" : phase === "ended" ? "Assistir de novo" : time > 0 ? "Continuar" : "Assistir"}
          </button>
          <button type="button" className="button" aria-disabled={!canSkip || time === 0} onClick={() => time > 0 && skip()}>
            <SkipForward aria-hidden="true" className="size-4" />
            Pular {SKIP_TIME} s
          </button>
          <button type="button" className="button" onClick={restart}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Recomeçar
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Vídeo">
        <div className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <PartStrip parts={parts} position={position} />
        {/* The title changes with every part, so only what matters is announced. */}
        <p className="sr-only" aria-live="polite">
          {phase === "stalled" || phase === "ended" ? title : ""}
        </p>
      </Panel>
    </LabLayout>
  )
}
