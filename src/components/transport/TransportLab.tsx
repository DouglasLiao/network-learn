"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Cloud, CloudOff, FastForward, PackageX, RotateCcw, Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import PlayButton from "@/components/lesson/PlayButton"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { FILE_SIZES, MAX_LOSS_PERCENT, RECEIVER_WINDOW_RANGE, TRANSPORT_LEGEND } from "@/constants/transport"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { OPENING, type ConnectionSnapshot } from "@/engines/transport/connection"
import type { TcpEvent } from "@/engines/transport/simulation"
import { useDecimal } from "@/hooks/useDecimal"
import { usePlaying } from "@/hooks/usePlaying"
import { useTcpConnection } from "@/hooks/useTcpConnection"
import { completeMission } from "@/lib/progress"

import HandshakeSteps from "./HandshakeSteps"
import WindowChart from "./WindowChart"
import WindowStrip from "./WindowStrip"

const TransportStage = dynamic(() => import("@/scenes/lessons/TransportStage"), { ssr: false })

const HANDSHAKE_MISSION = "tcp-aperto-de-mao"
const MISSION_CHECKS: Record<string, (event: TcpEvent) => boolean> = {
  "tcp-retransmissao-rapida": ({ kind }) => kind === "fast-retransmit",
  "tcp-timeout": ({ kind, outage }) => kind === "timeout" && outage,
}

type StateId = "down" | "back" | "recovery" | "slowStart" | "avoidance" | "closing" | "finished" | "opening"

function stateOf({ state, transfer }: ConnectionSnapshot): StateId {
  if (state === "closing" || state === "finished") return state
  if (state !== "open") return "opening"
  if (transfer.networkDown) return "down"
  if (transfer.outage) return "back"
  return ({ "fast-recovery": "recovery", "slow-start": "slowStart", "congestion-avoidance": "avoidance" } as const)[transfer.phase]
}

export default function TransportLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("transport.lab")
  const common = useTranslations("common.lesson")
  const decimal = useDecimal()
  const { playing, togglePlaying, play } = usePlaying()
  const [lossPercent, setLossPercent] = useState(0)
  const { connection, snapshot, fileSize, act, configure, restart } = useTcpConnection({ playing })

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

  const current = stateOf(snapshot)
  const growing = current === "slowStart" || current === "avoidance"
  const detail = t(`states.${current}.detail`, {
    segment: transfer.base,
    flags: snapshot.control?.flags ?? "FIN",
    size: transfer.size,
    time: decimal(snapshot.now),
    count: transfer.retransmissions,
    opened,
    total: OPENING.length,
  })
  const lastEvent = events.at(-1)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("chart")} className="p-4">
          <dl className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
            <Figure label={t("window")} value={decimal(transfer.cwnd)} />
            <Figure label={t("acknowledged")} value={`${transfer.base}/${transfer.size}`} />
            <Figure label={t("retransmissions")} value={String(transfer.retransmissions)} />
            <Figure label={t("time")} value={decimal(snapshot.now)} />
          </dl>
          <WindowChart snapshot={transfer} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TRANSPORT_LEGEND.map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))}>
        {(stage) => <TransportStage connection={connection} control={snapshot.control} {...stage} />}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-x-3 gap-y-3 p-3">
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
                {t(`opening.step${opened as 0 | 1 | 2}`)}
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
                {t("openAtOnce")}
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
                {t("lose")}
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
                {t(networkDown ? "bringBack" : "takeDown")}
              </button>
            </>
          )}
          <PlayButton playing={playing} onToggle={togglePlaying} />
          <button type="button" className="button" onClick={() => restart()}>
            <RotateCcw aria-hidden="true" className="size-4" />
            {common("restart")}
          </button>
        </div>
        <label className="control">
          {t("file")}
          <select value={fileSize} onChange={({ target }) => restart(Number(target.value))}>
            {FILE_SIZES.map(({ size, amount, unit }) => (
              <option key={size} value={size}>
                {`${decimal(amount)} ${unit}`}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>{t.rich("receiverWindow", { value: transfer.receiverWindow, ...TAGS })}</span>
          <input
            type="range"
            {...RECEIVER_WINDOW_RANGE}
            value={transfer.receiverWindow}
            onChange={({ target }) => configure({ receiverWindow: target.valueAsNumber })}
          />
        </label>
        <label className="control">
          <span>{t.rich("loss", { value: lossPercent, ...TAGS })}</span>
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
        <SpeedSelect />
      </Panel>

      <Panel label={t("state")}>
        <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-xl font-semibold">{t(`states.${current}.name`)}</h2>
          <p className="text-sm text-ink-soft">{growing && transfer.cwnd >= transfer.receiverWindow ? `${detail} ${t("states.limited")}` : detail}</p>
        </div>
        {opening ? <HandshakeSteps snapshot={snapshot} /> : <WindowStrip snapshot={transfer} />}
        <p className="sr-only" aria-live="polite">
          {lastEvent && t(`events.${lastEvent.kind}`, { seq: lastEvent.seq })}
        </p>
      </Panel>
    </LabLayout>
  )
}
