"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { FastForward, RotateCcw, Scissors, StepForward } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import { MAIL_COLORS, RELAY_LEGEND, RELAY_PLACES, type RelayPlace } from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isDelivered } from "@/engines/email/relay"
import { useRelay } from "@/hooks/useRelay"
import { completeMission } from "@/lib/progress"

import ConnectionStrip from "./ConnectionStrip"
import { formatMinutes } from "./describe-mail"
import { describeRelay } from "./describe-relay"

const RelayStage = dynamic(() => import("@/scenes/lessons/RelayStage"), { ssr: false })

const PLACES = Object.keys(RELAY_PLACES) as RelayPlace[]

export default function RelayLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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

  const { title, detail } = describeRelay(relay, current)
  const lines = current ? [...log, current] : log

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Na caixa da Bia" value={String(inbox)} />
            <Figure label="Conexões" value={String(relay.connections)} />
            <Figure label="Espera" value={formatMinutes(relay.minutes)} />
          </dl>
          <Transcript
            lines={lines.map(({ from, tone, text }) => ({ speaker: RELAY_PLACES[from], text, color: MAIL_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={RELAY_LEGEND}>
        {(stage) => (
          <RelayStage
            labels={PLACES.map((id) => ({
              id,
              text: copies[id] > 1 ? `${RELAY_PLACES[id]}: ${copies[id]} cópias` : RELAY_PLACES[id],
              settled: true,
            }))}
            piles={PLACES.map((at) => ({ at, letters: Array.from({ length: copies[at] }, () => undefined) }))}
            open={open?.hop}
            broken={broken?.hop}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <button type="button" className="button button-primary" aria-disabled={playing || delivered} onClick={advance}>
          <StepForward aria-hidden="true" className="size-4" />
          Próxima linha
        </button>
        <button type="button" className="button" aria-disabled={playing || delivered} onClick={follow}>
          <FastForward aria-hidden="true" className="size-4" />
          Seguir a conexão
        </button>
        <button type="button" className="button" aria-disabled={!open} onClick={cut}>
          <Scissors aria-hidden="true" className="size-4" />
          Cortar a conexão
        </button>
        <button type="button" className="button" onClick={restart}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Recomeçar
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Conexão">
        <div aria-live="polite" className="min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <ConnectionStrip relay={relay} />
      </Panel>
    </LabLayout>
  )
}
