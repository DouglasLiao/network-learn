"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { FastForward, RotateCcw, Scissors, StepForward } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import { MAIL_COLORS, RELAY_LEGEND, RELAY_PLACES } from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isDelivered, type RelayStep } from "@/engines/email/relay"
import { useRelay } from "@/hooks/useRelay"
import { completeMission } from "@/lib/progress"

import ConnectionStrip from "./ConnectionStrip"
import { formatMinutes } from "./describe-mail"
import { describeRelay } from "./describe-relay"

const RelayStage = dynamic(() => import("@/scenes/lessons/RelayStage"), { ssr: false })

export default function RelayLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("email-relay.lab")
  const shared = useTranslations("email-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, relay, advance, follow, cut, restart } = useRelay()
  const { copies, cuts, open, broken, log } = relay
  const delivered = isDelivered(relay)
  const { inbox } = copies

  useEffect(() => {
    if (!delivered) return
    if (inbox === 1 && cuts.early > 0) completeMission("email-corte-cedo")
    if (inbox > 1) completeMission("email-duplicada")
    if (cuts.late > 0 && cuts.early + cuts.gap === 0) completeMission("email-corte-tardio")
  }, [delivered, inbox, cuts])

  const textOf = ({ line }: RelayStep) => t(`lines.${line}.text`)
  const told = current ?? (open ? log.at(-1) : undefined)
  const { id: status, values } = describeRelay(relay)
  const title = told ? `${shared(`places.${told.from}`)}: ${textOf(told)}` : t(`status.${status}.title`, values)
  const detail = told ? t(`lines.${told.line}.detail`) : t(`status.${status}.detail`, values)
  const lines = current ? [...log, current] : log

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("transcript")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={shared("inMailbox")} value={String(inbox)} />
            <Figure label={t("connections")} value={String(relay.connections)} />
            <Figure label={t("wait")} value={formatMinutes(relay.minutes)} />
          </dl>
          <Transcript
            lines={lines.map((step) => ({ speaker: shared(`places.${step.from}`), text: textOf(step), color: MAIL_COLORS[step.tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={RELAY_LEGEND.map(({ id, color }) => ({ color, label: shared(`legend.${id}`) }))}>
        {(stage) => (
          <RelayStage
            labels={RELAY_PLACES.map((id) => ({
              id,
              text: copies[id] > 1 ? t("copies", { place: shared(`places.${id}`), count: copies[id] }) : shared(`places.${id}`),
              settled: true,
            }))}
            piles={RELAY_PLACES.map((at) => ({ at, letters: Array.from({ length: copies[at] }, () => undefined) }))}
            open={open?.hop}
            broken={broken?.hop}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <button type="button" className="button button-primary" aria-disabled={playing || delivered} onClick={advance}>
          <StepForward aria-hidden="true" className="size-4" />
          {t("nextLine")}
        </button>
        <button type="button" className="button" aria-disabled={playing || delivered} onClick={follow}>
          <FastForward aria-hidden="true" className="size-4" />
          {t("follow")}
        </button>
        <button type="button" className="button" aria-disabled={!open} onClick={cut}>
          <Scissors aria-hidden="true" className="size-4" />
          {t("cut")}
        </button>
        <button type="button" className="button" onClick={restart}>
          <RotateCcw aria-hidden="true" className="size-4" />
          {shared("startOver")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("connection")}>
        <div aria-live="polite" className="min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <ConnectionStrip relay={relay} />
      </Panel>
    </LabLayout>
  )
}
