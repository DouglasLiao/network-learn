"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Send } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  ADDRESSES,
  LINK_LIMIT,
  PACKET_COLORS,
  PACKET_SIZES,
  PACKET_TONES,
  TARGETS,
  TUNNEL_PLACES,
  TUNNEL_ROUTES,
  type TargetId,
  type TunnelRoute,
} from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { LARGEST_INSIDE, sealedSize, usesTunnel, type TunnelStep } from "@/engines/vpn/tunnel"
import { useTunnel } from "@/hooks/useTunnel"
import { completeMission } from "@/lib/progress"

import { describeTunnel } from "./describe-tunnel"
import PacketBoxes from "./PacketBoxes"

const RouteStage = dynamic(() => import("@/scenes/lessons/RouteStage"), { ssr: false })

/** What the texts of a step may mention: the addresses that can be read on it, its size and the limits. */
const valuesOf = ({ outer, inner, bytes }: TunnelStep) => ({
  ...(outer ?? inner),
  bytes,
  limit: LINK_LIMIT,
  largest: LARGEST_INSIDE,
})

export default function TunnelLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("vpn-tunnel.lab")
  const shared = useTranslations("vpn-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, said, state, next, send, configure } = useTunnel()
  const { route, target, size } = next.settings
  const { reachedInternal, split, fitted, seen } = state

  useEffect(() => {
    if (reachedInternal) completeMission("vpn-tunel")
    if (split.length === TARGETS.length) completeMission("vpn-desvio")
    if (fitted) completeMission("vpn-tamanho")
  }, [reachedInternal, split, fitted])

  const labels = TUNNEL_PLACES.map((id) => ({
    id,
    text: t(`places.${id}`),
    settled: id === "you" || id === target || current?.from === id || current?.to === id,
  }))
  const status = describeTunnel(state)
  const { title, detail } = current
    ? {
        title: `${t(`places.${current.from}`)}: ${t(`steps.${current.id}.text`, valuesOf(current))}`,
        detail: t(`steps.${current.id}.detail`, valuesOf(current)),
      }
    : { title: t(`status.${status}.title`), detail: t(`status.${status}.detail`, { largest: LARGEST_INSIDE }) }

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
        <Panel label={shared("transcript")} className="p-4">
          <dl className="mb-3 grid grid-cols-2 gap-x-4 text-sm">
            <dt className="text-ink-soft">{t("seenByCafe")}</dt>
            <dd className="text-right font-mono text-xs leading-5">{seen?.cafe ?? "–"}</dd>
            <dt className="text-ink-soft">{t("seenByTarget")}</dt>
            <dd className="text-right font-mono text-xs leading-5">{seen ? (seen.target ?? t("seenNothing")) : "–"}</dd>
          </dl>
          <Transcript
            lines={said.map((step) => ({
              speaker: t(`places.${step.from}`),
              text: t(`steps.${step.id}.text`, valuesOf(step)),
              color: PACKET_COLORS[step.tone],
            }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={PACKET_TONES.map((tone) => ({ color: PACKET_COLORS[tone], label: t(`legend.${tone}`) }))}>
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

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A packet keeps the settings that it left with. */}
        <fieldset disabled={playing} className="contents">
          <label className="control">
            <span>{shared("throughVpn")}</span>
            <select value={route} onChange={({ target }) => configure({ route: target.value as TunnelRoute })}>
              {TUNNEL_ROUTES.map((id) => (
                <option key={id} value={id}>
                  {shared(`routes.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("to")}</span>
            <select value={target} onChange={({ target }) => configure({ target: target.value as TargetId })}>
              {TARGETS.map((id) => (
                <option key={id} value={id}>
                  {t(`places.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("size")}</span>
            <select value={size} onChange={({ target }) => configure({ size: Number(target.value) })}>
              {PACKET_SIZES.map((bytes) => (
                <option key={bytes} value={bytes}>
                  {t("bytes", { bytes })}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={send}>
          <Send aria-hidden="true" className="size-4" />
          {common("send")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("packet")} className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <PacketBoxes {...envelope} />
      </Panel>
    </LabLayout>
  )
}
