"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { CloudOff, PackageX, RotateCcw } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import PlayButton from "@/components/lesson/PlayButton"
import type { Tab } from "@/components/lesson/Tabs"
import { MAX_LOSS_PERCENT, RECEIVER_WINDOW_RANGE, SPEEDS, TRANSPORT_LEGEND } from "@/constants/transport"
import type { Mission } from "@/content/lessons"
import type { TcpEvent, TcpSnapshot } from "@/engines/transport/simulation"
import { usePlaying } from "@/hooks/usePlaying"
import { useTcpSimulation } from "@/hooks/useTcpSimulation"
import { completeMission } from "@/lib/progress"

import { describeEvent, formatNumber } from "./describe-event"
import WindowChart from "./WindowChart"
import WindowStrip from "./WindowStrip"

const TransportStage = dynamic(() => import("@/scenes/lessons/TransportStage"), { ssr: false })

const MISSION_CHECKS: Record<string, (event: TcpEvent) => boolean> = {
  "tcp-retransmissao-rapida": ({ kind }) => kind === "fast-retransmit",
  "tcp-timeout": ({ kind, outage }) => kind === "timeout" && outage,
  "tcp-janela-pequena": ({ kind, outage, inFlight }) => kind === "timeout" && !outage && inFlight <= 3,
}

function describePhase({ phase, base, cwnd, receiverWindow }: TcpSnapshot) {
  if (phase === "fast-recovery") {
    return { name: "Recuperação rápida", detail: `O segmento ${base} foi reenviado. Falta o ACK dele.` }
  }
  const limited = cwnd >= receiverWindow ? " Agora quem limita o envio é o destinatário." : ""
  return phase === "slow-start"
    ? { name: "Partida lenta", detail: `Cada ACK soma 1 à janela, que dobra a cada RTT.${limited}` }
    : { name: "Prevenção de congestionamento", detail: `A janela cresce cerca de 1 segmento por RTT.${limited}` }
}

export default function TransportLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playing, togglePlaying } = usePlaying()
  const [speed, setSpeed] = useState(1)
  const [lossPercent, setLossPercent] = useState(0)
  const { simulation, snapshot, configure, restart } = useTcpSimulation({ playing, speed })

  const { events } = snapshot
  useEffect(() => {
    for (const [id, check] of Object.entries(MISSION_CHECKS)) {
      if (events.some(check)) completeMission(id)
    }
  }, [events])

  const phase = describePhase(snapshot)
  const lastEvent = events.at(-1)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Gráfico" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Janela (cwnd)" value={formatNumber(snapshot.cwnd)} />
            <Figure label="Em trânsito" value={String(snapshot.inFlight)} />
            <Figure label="ACKs duplicados" value={String(snapshot.duplicateAcks)} />
          </dl>
          <WindowChart snapshot={snapshot} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TRANSPORT_LEGEND}>
        {(stage) => <TransportStage simulation={simulation} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-x-3 gap-y-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          <PlayButton playing={playing} onToggle={togglePlaying} />
          <button type="button" className="button button-primary" onClick={() => simulation.loseNextSegment()}>
            <PackageX aria-hidden="true" className="size-4" />
            Perder um segmento
          </button>
          <button type="button" className="button" onClick={() => simulation.loseEverythingInTransit()}>
            <CloudOff aria-hidden="true" className="size-4" />
            Derrubar a rede
          </button>
          <button type="button" className="button" onClick={restart}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Reiniciar
          </button>
        </div>
        <label className="control">
          <span>
            Janela do destinatário: <strong>{snapshot.receiverWindow}</strong>
          </span>
          <input
            type="range"
            {...RECEIVER_WINDOW_RANGE}
            value={snapshot.receiverWindow}
            onChange={({ target }) => configure({ receiverWindow: target.valueAsNumber })}
          />
        </label>
        <label className="control">
          <span>
            Perda aleatória: <strong>{lossPercent}%</strong>
          </span>
          <input
            type="range"
            min={0}
            max={MAX_LOSS_PERCENT}
            value={lossPercent}
            onChange={({ target }) => {
              setLossPercent(target.valueAsNumber)
              configure({ lossRate: target.valueAsNumber / 100 })
            }}
          />
        </label>
        <label className="control">
          Velocidade
          <select value={speed} onChange={({ target }) => setSpeed(Number(target.value))}>
            {SPEEDS.map((option) => (
              <option key={option} value={option}>
                {option.toLocaleString("pt-BR")}×
              </option>
            ))}
          </select>
        </label>
      </Panel>

      <Panel label="Estado da conexão">
        <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-xl font-semibold">{phase.name}</h2>
          <p className="text-sm text-ink-soft">{phase.detail}</p>
        </div>
        <WindowStrip snapshot={snapshot} />
        <p className="sr-only" aria-live="polite">
          {lastEvent && describeEvent(lastEvent)}
        </p>
      </Panel>
    </LabLayout>
  )
}
