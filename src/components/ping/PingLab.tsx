"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { DoorOpen, Route, Send } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  LOSS_RANGE,
  PING_LEGEND,
  PING_MODES,
  REPLY_TTL,
  TARGET_IDS,
  TTL_RANGE,
  type PingMode,
  type TargetId,
} from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { usePing } from "@/hooks/usePing"
import { useTargetName } from "@/hooks/useTargetName"
import { completeMission } from "@/lib/progress"

import MessageStack from "./MessageStack"
import PingEvent from "./PingEvent"
import { PingResults, TraceTable } from "./PingResults"

const PingStage = dynamic(() => import("@/scenes/lessons/PingStage"), { ssr: false })

export default function PingLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("ping-path.lab")
  const shared = useTranslations("ping-shared.lab")
  const common = useTranslations("common.lesson")
  const nameOf = useTargetName()
  const { playback, playing, current, attempts, send, traceRoute } = usePing()
  const [mode, setMode] = useState<PingMode>("ping")
  const [target, setTarget] = useState<TargetId>("shop")
  const [ttl, setTtl] = useState(TTL_RANGE.max)
  /** Percentage. */
  const [loss, setLoss] = useState(LOSS_RANGE.min)
  const tracing = mode === "trace"

  useEffect(() => {
    const toQuiet = attempts.filter((attempt) => attempt.target === "quiet" && !attempt.trace)
    const ignored = toQuiet.some(({ method, outcome }) => method === "echo" && outcome.result === "silence")
    const open = toQuiet.some(({ method, outcome }) => method === "tcp" && outcome.result === "answered")
    if (ignored && open) completeMission("ping-calado")
    for (const { trace, outcome } of attempts) {
      if (!trace && outcome.result === "exceeded") completeMission("ping-ttl")
      if (trace && outcome.result === "answered") completeMission("ping-rota")
    }
  }, [attempts])

  // Attempts of the last traceroute: it starts at 1, and each one adds 1.
  const hops = attempts.slice(attempts.findLastIndex(({ trace, ttl }) => trace && ttl === 1)).filter(({ trace }) => trace)
  const traced = hops.length > 0 && hops[0].target === target ? hops : []
  const last = attempts.findLast((attempt) => attempt.trace === tracing && attempt.target === target)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("result")} className="p-4">
          {tracing ? <TraceTable hops={traced} target={target} /> : <PingResults attempts={attempts} target={target} />}
        </Panel>
      }
    >
      <LessonStage
        missions={missions}
        legend={PING_LEGEND.map(({ color, id }) => ({ color, label: t(`legend.${id}`) }))}
      >
        {(stage) => (
          <PingStage
            playback={playback}
            current={current}
            target={nameOf(target)}
            empty={target === "nobody"}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* While a message is on its way, its target and mode stay in place. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("experiment")}
            options={PING_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
            value={mode}
            onChange={setMode}
          />
          <label className="control">
            {shared("target")}
            <select value={target} onChange={(event) => setTarget(event.target.value as TargetId)}>
              {TARGET_IDS.map((id) => (
                <option key={id} value={id}>
                  {nameOf(id)}
                </option>
              ))}
            </select>
          </label>
          {!tracing && (
            <>
              <label className="control">
                <span>{t.rich("ttl", { ...TAGS, ttl })}</span>
                <input type="range" {...TTL_RANGE} value={ttl} onChange={(event) => setTtl(event.target.valueAsNumber)} />
              </label>
              <label className="control">
                <span>{t.rich("loss", { ...TAGS, loss })}</span>
                <input type="range" {...LOSS_RANGE} value={loss} onChange={(event) => setLoss(event.target.valueAsNumber)} />
              </label>
            </>
          )}
        </fieldset>
        {/* Out of the fieldset and never disabled, so that keyboard focus stays on them. */}
        <div className="flex flex-wrap gap-1.5">
          {tracing ? (
            <button
              type="button"
              className="button button-primary"
              aria-disabled={playing}
              onClick={() => traceRoute(target)}
            >
              <Route aria-hidden="true" className="size-4" />
              {t("trace")}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="button button-primary"
                aria-disabled={playing}
                onClick={() => send({ target, ttl, method: "echo" }, loss / 100)}
              >
                <Send aria-hidden="true" className="size-4" />
                {shared("sendPing")}
              </button>
              <button
                type="button"
                className="button"
                aria-disabled={playing}
                onClick={() => send({ target, ttl: REPLY_TTL, method: "tcp" }, loss / 100)}
              >
                <DoorOpen aria-hidden="true" className="size-4" />
                {t("testPort")}
              </button>
            </>
          )}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={shared("conversation")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <PingEvent current={current} last={last} tracing={tracing} />
        </div>
        <MessageStack kind={current?.kind ?? "echo"} ttl={current?.ttl ?? (tracing ? 1 : ttl)} />
      </Panel>
    </LabLayout>
  )
}
