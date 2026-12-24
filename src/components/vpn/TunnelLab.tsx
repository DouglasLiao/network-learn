"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Send } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  ADDRESSES,
  PACKET_COLORS,
  PACKET_SIZES,
  TARGETS,
  TUNNEL_LEGEND,
  TUNNEL_PLACES,
  TUNNEL_ROUTES,
  type TargetId,
  type TunnelPlace,
  type TunnelRoute,
} from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { sealedSize, usesTunnel } from "@/engines/vpn/tunnel"
import { useTunnel } from "@/hooks/useTunnel"
import { completeMission } from "@/lib/progress"

import { describeTunnel } from "./describe-tunnel"
import PacketBoxes from "./PacketBoxes"

const RouteStage = dynamic(() => import("@/scenes/lessons/RouteStage"), { ssr: false })

const PLACES = Object.keys(TUNNEL_PLACES) as TunnelPlace[]

export default function TunnelLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, said, state, next, send, configure } = useTunnel()
  const { route, target, size } = next.settings
  const { reachedInternal, split, fitted, seen } = state

  useEffect(() => {
    if (reachedInternal) completeMission("vpn-tunel")
    if (split.length === TARGETS.length) completeMission("vpn-desvio")
    if (fitted) completeMission("vpn-tamanho")
  }, [reachedInternal, split, fitted])

  const labels = PLACES.map((id) => ({
    id,
    text: TUNNEL_PLACES[id],
    settled: id === "you" || id === target || current?.from === id || current?.to === id,
  }))
  const { title, detail } = current
    ? { title: `${TUNNEL_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeTunnel(state)

  // Between two packets, the one about to leave.
  const sealed = usesTunnel(next.settings)
  const envelope = current ?? {
    outer: sealed ? { from: ADDRESSES.laptop, to: ADDRESSES.gateway } : null,
    inner: { from: sealed ? ADDRESSES.tunnel : ADDRESSES.laptop, to: ADDRESSES[target] },
    bytes: sealed ? sealedSize(size) : size,
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <dl className="mb-3 grid grid-cols-2 gap-x-4 text-sm">
            <dt className="text-ink-soft">O café viu você falar com</dt>
            <dd className="text-right font-mono text-xs leading-5">{seen?.cafe ?? "–"}</dd>
            <dt className="text-ink-soft">O destino viu um pacote de</dt>
            <dd className="text-right font-mono text-xs leading-5">{seen?.target ?? "–"}</dd>
          </dl>
          <Transcript
            lines={said.map(({ from, tone, text }) => ({
              speaker: TUNNEL_PLACES[from],
              text,
              color: PACKET_COLORS[tone],
            }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={TUNNEL_LEGEND}>
        {(stage) => (
          <RouteStage
            layout="tunnel"
            labels={labels}
            tunnel={route !== "off"}
            current={
              current && {
                from: current.from,
                to: current.to,
                color: PACKET_COLORS[current.tone],
                sealed: current.outer !== null,
              }
            }
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A packet keeps the settings that it left with. */}
        <fieldset disabled={playing} className="contents">
          <label className="control">
            <span>Pela VPN</span>
            <select value={route} onChange={({ target }) => configure({ route: target.value as TunnelRoute })}>
              {TUNNEL_ROUTES.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Para</span>
            <select value={target} onChange={({ target }) => configure({ target: target.value as TargetId })}>
              {TARGETS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Tamanho</span>
            <select value={size} onChange={({ target }) => configure({ size: Number(target.value) })}>
              {PACKET_SIZES.map((bytes) => (
                <option key={bytes} value={bytes}>
                  {bytes} bytes
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={send}>
          <Send aria-hidden="true" className="size-4" />
          Enviar
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Pacote" className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <PacketBoxes {...envelope} />
      </Panel>
    </LabLayout>
  )
}
