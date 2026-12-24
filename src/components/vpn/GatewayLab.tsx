"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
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
  SPY_COLORS,
  SPY_LEGEND,
  SPY_PLACES,
  type EveAction,
  type SpyPlace,
} from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { useGateway } from "@/hooks/useGateway"
import { completeMission } from "@/lib/progress"

import { describeGateway } from "./describe-gateway"
import EveView from "./EveView"
import WindowStrip from "./WindowStrip"

const RouteStage = dynamic(() => import("@/scenes/lessons/RouteStage"), { ssr: false })

const PLACES = Object.keys(SPY_PLACES) as SpyPlace[]

export default function GatewayLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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

  const labels = PLACES.map((id) => ({
    id,
    text: id === "eve" && state.held ? "Eva, com um pacote" : SPY_PLACES[id],
    settled: true,
  }))
  const { title, detail } = current
    ? { title: `${SPY_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeGateway(state)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <EveView protection={protection} number={next.copied?.number ?? null} />
          <Transcript
            lines={said.map(({ from, tone, text }) => ({ speaker: SPY_PLACES[from], text, color: SPY_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={SPY_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <ModeSwitch label="Proteção" options={PROTECTIONS} value={next.protection} onChange={protect} />
          <label className="control">
            <span>Eva</span>
            <select value={action} onChange={({ target }) => setAction(target.value as EveAction)}>
              {EVE_ACTIONS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div role="group" aria-label="Pacotes" className="flex flex-wrap gap-1.5">
          <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => send(action)}>
            <Send aria-hidden="true" className="size-4" />
            Enviar
          </button>
          <button type="button" className="button" aria-disabled={playing} onClick={sendBurst}>
            <Layers aria-hidden="true" className="size-4" />
            Mais {BURST}
          </button>
          <button type="button" className="button" aria-disabled={!canReplay} onClick={() => canReplay && replay()}>
            <Copy aria-hidden="true" className="size-4" />
            Repetir
          </button>
          <button type="button" className="button" aria-disabled={!canRelease} onClick={() => canRelease && release()}>
            <TimerReset aria-hidden="true" className="size-4" />
            Soltar
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Gateway">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <WindowStrip state={state} />
      </Panel>
    </LabLayout>
  )
}
