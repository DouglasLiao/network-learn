"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Mail as MailIcon, RotateCcw } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  ACCESS_PROTOCOLS,
  DEVICE_IDS,
  MAIL_COLORS,
  MAIL_STATUS,
  MAILBOX_LEGEND,
  MAILBOX_PLACES,
  type DeviceId,
  type MailboxPlace,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isMailboxFull, statusOf, type Mail } from "@/engines/email/mailbox"
import { useMailbox } from "@/hooks/useMailbox"
import { completeMission } from "@/lib/progress"

import { describeMailbox } from "./describe-mailbox"
import MailList from "./MailList"

const MailboxStage = dynamic(() => import("@/scenes/lessons/MailboxStage"), { ssr: false })

const PLACES = Object.keys(MAILBOX_PLACES) as MailboxPlace[]
const SMALL_BUTTON = "border-2 px-1.5 text-xs leading-5 font-semibold aria-disabled:opacity-50"

export default function MailboxLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, said, mailbox, begin, arrive, act, toggleOnline, download } = useMailbox()
  const { protocol, server, devices, caughtUp, missed } = mailbox
  const isImap = protocol === "imap"
  const full = isMailboxFull(mailbox)
  /** Read on one screen, and already shown as read on the other. */
  const mirrored = isImap && DEVICE_IDS.some((id) => devices[id].mails.some(({ readOn }) => readOn !== null && readOn !== id))

  useEffect(() => {
    if (mirrored) completeMission("email-duas-telas")
    if (caughtUp) completeMission("email-sem-rede")
    if (missed) completeMission("email-sumiu")
  }, [mirrored, caughtUp, missed])

  const mailsAt = (place: MailboxPlace): readonly Mail[] => (place === "server" ? server : devices[place].mails)
  const isOffline = (place: MailboxPlace) => place !== "server" && !devices[place].online
  const { title, detail } = current
    ? { title: `${MAILBOX_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeMailbox(mailbox)

  const deviceList = (id: DeviceId) => {
    const { online, mails } = devices[id]
    const name = MAILBOX_PLACES[id].toLowerCase()
    return (
      <MailList place={id} mails={mails} disabled={playing} onAct={(uid, kind) => act(id, uid, kind)}>
        {!isImap && (
          <button
            type="button"
            className={`${SMALL_BUTTON} border-packet`}
            aria-label={`Buscar no ${name}`}
            aria-disabled={playing || !online}
            onClick={() => download(id)}
          >
            Buscar
          </button>
        )}
        <button
          type="button"
          className={`${SMALL_BUTTON} ${online ? "border-ink" : "border-danger bg-danger text-night"}`}
          aria-label={`${online ? "Com rede: desligar" : "Sem rede: ligar"} no ${name}`}
          aria-disabled={playing}
          onClick={() => toggleOnline(id)}
        >
          {online ? "Com rede" : "Sem rede"}
        </button>
      </MailList>
    )
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <Transcript
            lines={said.map(({ from, tone, text }) => ({ speaker: MAILBOX_PLACES[from], text, color: MAIL_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={MAILBOX_LEGEND}>
        {(stage) => (
          <MailboxStage
            labels={PLACES.map((id) => ({
              id,
              text: isOffline(id) ? `${MAILBOX_PLACES[id]}: sem rede` : MAILBOX_PLACES[id],
              settled: true,
              outcome: isOffline(id) ? "delivered-corrupted" : undefined,
            }))}
            piles={PLACES.map((at) => ({ at, letters: mailsAt(at).map((mail) => MAIL_STATUS[statusOf(mail)].color) }))}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <ModeSwitch label="Protocolo" options={ACCESS_PROTOCOLS} value={protocol} onChange={begin} />
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing || full} onClick={arrive}>
          <MailIcon aria-hidden="true" className="size-4" />
          Chega uma mensagem
        </button>
        <button type="button" className="button" aria-disabled={playing} onClick={() => begin(protocol)}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Recomeçar
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Caixas">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
          {deviceList("phone")}
          <MailList place="server" mails={server} />
          {deviceList("laptop")}
        </div>
      </Panel>
    </LabLayout>
  )
}
