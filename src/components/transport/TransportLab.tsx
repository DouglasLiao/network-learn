"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Cloud, CloudOff, FastForward, PackageX, RotateCcw, Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import PlayButton from "@/components/lesson/PlayButton"
import type { Tab } from "@/components/lesson/Tabs"
import { FILE_SIZES, MAX_LOSS_PERCENT, RECEIVER_WINDOW_RANGE, SPEEDS, TRANSPORT_LEGEND } from "@/constants/transport"
import type { Mission } from "@/content/lessons"
import { OPENING, type ConnectionSnapshot } from "@/engines/transport/connection"
import type { TcpEvent, TcpSnapshot } from "@/engines/transport/simulation"
import { usePlaying } from "@/hooks/usePlaying"
import { useTcpConnection } from "@/hooks/useTcpConnection"
import { completeMission } from "@/lib/progress"

import { describeEvent, formatNumber } from "./describe-event"
import HandshakeSteps from "./HandshakeSteps"
import WindowChart from "./WindowChart"
import WindowStrip from "./WindowStrip"

const TransportStage = dynamic(() => import("@/scenes/lessons/TransportStage"), { ssr: false })

const HANDSHAKE_MISSION = "tcp-aperto-de-mao"
const MISSION_CHECKS: Record<string, (event: TcpEvent) => boolean> = {
  "tcp-retransmissao-rapida": ({ kind }) => kind === "fast-retransmit",
  "tcp-timeout": ({ kind, outage }) => kind === "timeout" && outage,
}

function describePhase({ phase, base, cwnd, receiverWindow, networkDown, outage }: TcpSnapshot) {
  if (networkDown) {
    return { name: "Rede fora do ar", detail: "Nada chega. A cada timeout, a espera até a próxima tentativa dobra." }
  }
  if (outage) {
    return { name: "Rede de volta", detail: "O remetente não sabe disso: só tenta de novo quando a espera acabar." }
  }
  if (phase === "fast-recovery") {
    return { name: "Recuperação rápida", detail: `O segmento ${base} foi reenviado. Falta o ACK dele.` }
  }
  const limited = cwnd >= receiverWindow ? " Agora quem limita o envio é o destinatário." : ""
  return phase === "slow-start"
    ? { name: "Partida lenta", detail: `Cada ACK soma 1 à janela, que dobra a cada RTT.${limited}` }
    : { name: "Prevenção de congestionamento", detail: `A janela cresce cerca de 1 segmento por RTT.${limited}` }
}

const STEP_LABELS = ["Enviar SYN", "Responder SYN-ACK", "Confirmar com ACK"]

function describeState({ state, opened, now, control, transfer }: ConnectionSnapshot) {
  if (state === "open") return describePhase(transfer)
  if (state === "closing") {
    return { name: "Encerramento", detail: `O arquivo chegou inteiro. ${control?.flags ?? "FIN"} a caminho.` }
  }
  if (state === "finished") {
    const { size, retransmissions } = transfer
    return {
      name: "Arquivo entregue",
      detail: `${size} segmentos em ${formatNumber(now)} RTTs, com ${retransmissions} ${retransmissions === 1 ? "reenvio" : "reenvios"}.`,
    }
  }
  return {
    name: "Abertura da conexão",
    detail: opened === 0 ? "Nenhum dado segue antes destas três mensagens." : `${opened} de ${OPENING.length} mensagens chegaram.`,
  }
}

export default function TransportLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playing, togglePlaying, play } = usePlaying()
  const [speed, setSpeed] = useState(1)
  const [lossPercent, setLossPercent] = useState(0)
  const { connection, snapshot, fileSize, act, configure, restart } = useTcpConnection({ playing, speed })

  const { transfer, state, opened, waiting, openedByHand } = snapshot
  const { events, networkDown } = transfer
  const sending = state === "open"
  const canLose = sending && !networkDown
  const opening = state === "closed" || state === "opening"
  useEffect(() => {
    for (const [id, check] of Object.entries(MISSION_CHECKS)) {
      if (events.some(check)) completeMission(id)
    }
  }, [events])
  useEffect(() => {
    if (openedByHand) completeMission(HANDSHAKE_MISSION)
  }, [openedByHand])

  const phase = describeState(snapshot)
  const lastEvent = events.at(-1)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Gráfico" className="p-4">
          <dl className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
            <Figure label="Janela (cwnd)" value={formatNumber(transfer.cwnd)} />
            <Figure label="Confirmados" value={`${transfer.base}/${transfer.size}`} />
            <Figure label="Reenvios" value={String(transfer.retransmissions)} />
            <Figure label="Tempo, em RTTs" value={formatNumber(snapshot.now)} />
          </dl>
          <WindowChart snapshot={transfer} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TRANSPORT_LEGEND}>
        {(stage) => <TransportStage connection={connection} control={snapshot.control} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-x-3 gap-y-3 p-3">
        <div className="flex flex-wrap gap-1.5">
          {opening ? (
            <>
              <button
                type="button"
                className="button button-primary"
                aria-disabled={!waiting}
                onClick={() => {
                  act((current) => current.step())
                  play()
                }}
              >
                <Send aria-hidden="true" className="size-4" />
                {STEP_LABELS[opened]}
              </button>
              <button
                type="button"
                className="button"
                aria-disabled={!waiting}
                onClick={() => {
                  act((current) => current.openAtOnce())
                  play()
                }}
              >
                <FastForward aria-hidden="true" className="size-4" />
                Abrir e enviar
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="button button-primary"
                aria-disabled={!canLose}
                onClick={() => canLose && act((current) => current.transfer.loseNextSegment())}
              >
                <PackageX aria-hidden="true" className="size-4" />
                Perder um segmento
              </button>
              <button
                type="button"
                className={`button ${networkDown ? "button-danger" : ""}`}
                aria-disabled={!sending}
                onClick={() =>
                  sending &&
                  act(({ transfer }) => (networkDown ? transfer.bringNetworkBack() : transfer.takeNetworkDown()))
                }
              >
                {networkDown ? (
                  <Cloud aria-hidden="true" className="size-4" />
                ) : (
                  <CloudOff aria-hidden="true" className="size-4" />
                )}
                {networkDown ? "Religar a rede" : "Derrubar a rede"}
              </button>
            </>
          )}
          <PlayButton playing={playing} onToggle={togglePlaying} />
          <button type="button" className="button" onClick={() => restart()}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Reiniciar
          </button>
        </div>
        <label className="control">
          Arquivo
          <select value={fileSize} onChange={({ target }) => restart(Number(target.value))}>
            {FILE_SIZES.map(({ size, label }) => (
              <option key={size} value={size}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>
            Janela do destinatário: <strong>{transfer.receiverWindow}</strong>
          </span>
          <input
            type="range"
            {...RECEIVER_WINDOW_RANGE}
            value={transfer.receiverWindow}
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
        {opening ? <HandshakeSteps snapshot={snapshot} /> : <WindowStrip snapshot={transfer} />}
        <p className="sr-only" aria-live="polite">
          {lastEvent && describeEvent(lastEvent)}
        </p>
      </Panel>
    </LabLayout>
  )
}
