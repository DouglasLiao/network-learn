"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Copy, Layers, Send, TimerReset } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  BURST,
  EVE_ACTIONS,
  PROTECTIONS,
  REPLAY_WINDOW,
  SPY_COLORS,
  SPY_PLACES,
  SPY_TONES,
  type EveAction,
} from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import type { SpyStep } from "@/engines/vpn/gateway"
import { useGateway } from "@/hooks/useGateway"
import { completeMission } from "@/lib/progress"

import { describeGateway } from "./describe-gateway"
import EveView from "./EveView"
import WindowStrip from "./WindowStrip"

const RouteStage = dynamic(() => import("@/scenes/lessons/RouteStage"), { ssr: false })

export default function GatewayLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("vpn-gateway.lab")
  const shared = useTranslations("vpn-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, said, state, next, send, sendBurst, replay, release, protect } = useGateway()
  const [action, setAction] = useState<EveAction>("watch")
  const { protection, refusals } = state
  const canReplay = !playing && state.copied !== null && state.copied !== state.held
  const canRelease = !playing && state.held !== null

  useEffect(() => {
    if (protection === "ah" && refusals.includes("altered")) completeMission("vpn-leitura")
    if (refusals.includes("repeated")) completeMission("vpn-repeticao")
    if (refusals.includes("late")) completeMission("vpn-janela")
  }, [protection, refusals])

  /** What the texts of a step may mention. In a burst, the packet is the last one. */
  const valuesOf = ({ packet: { number, altered } }: SpyStep) => ({
    number,
    first: number - BURST + 1,
    count: BURST,
    window: REPLAY_WINDOW,
    order: t(altered ? "order.altered" : "order.original"),
  })

  const labels = SPY_PLACES.map((id) => ({
    id,
    text: id === "eve" && state.held ? t("eveHolding") : t(`places.${id}`),
    settled: true,
  }))
  const status = describeGateway(state)
  const { title, detail } = current
    ? {
        title: `${t(`places.${current.from}`)}: ${t(`steps.${current.id}.text`, valuesOf(current))}`,
        detail: t(`steps.${current.id}.detail`, valuesOf(current)),
      }
    : { title: t(`status.${status}.title`), detail: t(`status.${status}.detail`, { count: state.delivered }) }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("transcript")} className="p-4">
          <EveView protection={protection} number={next.copied?.number ?? null} />
          <Transcript
            lines={said.map((step) => ({
              speaker: t(`places.${step.from}`),
              text: t(`steps.${step.id}.text`, valuesOf(step)),
              color: SPY_COLORS[step.tone],
            }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={SPY_TONES.map((tone) => ({ color: SPY_COLORS[tone], label: t(`legend.${tone}`) }))}>
        {(stage) => (
          <RouteStage
            layout="spy"
            labels={labels}
            tunnel={protection === "esp"}
            current={
              current && {
                from: current.from,
                to: current.to,
                color: SPY_COLORS[current.tone],
                sealed: current.from !== "gateway" || current.to === "gateway",
              }
            }
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("protection")}
            options={PROTECTIONS.map((id) => ({ id, label: t(`protections.${id}`) }))}
            value={next.protection}
            onChange={protect}
          />
          <label className="control">
            <span>{t("eve")}</span>
            <select value={action} onChange={({ target }) => setAction(target.value as EveAction)}>
              {EVE_ACTIONS.map((id) => (
                <option key={id} value={id}>
                  {t(`actions.${id}`)}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div role="group" aria-label={t("packets")} className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => send(action)}>
            <Send aria-hidden="true" className="size-4" />
            {common("send")}
          </button>
          <button type="button" className="button" aria-disabled={playing} onClick={sendBurst}>
            <Layers aria-hidden="true" className="size-4" />
            {t("burst", { count: BURST })}
          </button>
          <button type="button" className="button" aria-disabled={!canReplay} onClick={() => canReplay && replay()}>
            <Copy aria-hidden="true" className="size-4" />
            {t("replay")}
          </button>
          <button type="button" className="button" aria-disabled={!canRelease} onClick={() => canRelease && release()}>
            <TimerReset aria-hidden="true" className="size-4" />
            {t("release")}
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("gateway")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <WindowStrip state={state} />
      </Panel>
    </LabLayout>
  )
}
