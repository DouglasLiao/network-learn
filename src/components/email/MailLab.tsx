"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Hourglass, Power, Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  MAIL_COLORS,
  MAIL_LEGEND,
  MAIL_PLACES,
  RECIPIENTS,
  TIME_STEPS,
  type MailPlace,
  type RecipientId,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isQueueFull } from "@/engines/email/mail"
import { useMail } from "@/hooks/useMail"
import { completeMission } from "@/lib/progress"

import { describeMail, formatMinutes } from "./describe-mail"
import LetterTable from "./LetterTable"

const MailStage = dynamic(() => import("@/scenes/lessons/MailStage"), { ssr: false })

export default function MailLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, said, mail, send, wait, toggleServer } = useMail()
  const [recipient, setRecipient] = useState<RecipientId>("bia")
  const full = isQueueFull(mail)
  const delivered = mail.inbox.length > 0
  const late = mail.inbox.some(({ waited }) => waited > 0)
  const returned = mail.returned.length > 0

  useEffect(() => {
    if (delivered) completeMission("email-entrega")
    if (late) completeMission("email-fila")
    if (returned) completeMission("email-devolucao")
  }, [delivered, late, returned])

  const talking = (place: MailPlace) => current?.from === place || current?.to === place
  const labels = [
    { id: "ana", text: MAIL_PLACES.ana, settled: true },
    { id: "outbox", text: `${MAIL_PLACES.outbox}: ${mail.queue.length} na fila`, settled: true },
    { id: "dns", text: MAIL_PLACES.dns, settled: talking("dns") },
    {
      id: "inbox",
      text: mail.online ? MAIL_PLACES.inbox : `${MAIL_PLACES.inbox}: desligado`,
      settled: true,
      outcome: mail.online ? undefined : "delivered-corrupted",
    },
  ]
  const { title, detail } = current
    ? { title: `${MAIL_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeMail(mail, said)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Na caixa da Bia" value={String(mail.inbox.length)} />
            <Figure label="Devolvidas" value={String(mail.returned.length)} />
            <Figure label="Relógio" value={formatMinutes(mail.clock)} />
          </dl>
          <Transcript
            lines={said.map(({ from, tone, text }) => ({ speaker: MAIL_PLACES[from], text, color: MAIL_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={MAIL_LEGEND}>
        {(stage) => (
          <MailStage
            labels={labels}
            piles={[
              { at: "ana", letters: mail.returned.map(() => "danger") },
              { at: "outbox", letters: mail.queue.map(() => undefined) },
              { at: "inbox", letters: mail.inbox.map(() => undefined) },
            ]}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          <span>Para</span>
          <select disabled={playing} value={recipient} onChange={({ target }) => setRecipient(target.value as RecipientId)}>
            {RECIPIENTS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="button button-primary"
          aria-disabled={playing || full}
          onClick={() => send(recipient)}
        >
          <Send aria-hidden="true" className="size-4" />
          Enviar
        </button>
        <button
          type="button"
          className={`button ${mail.online ? "" : "button-danger"}`}
          aria-disabled={playing}
          onClick={toggleServer}
        >
          <Power aria-hidden="true" className="size-4" />
          {mail.online ? "Derrubar servidor" : "Religar servidor"}
        </button>
        <div role="group" aria-label="Tempo" className="flex flex-wrap gap-1.5">
          {TIME_STEPS.map(({ minutes, label }) => (
            <button key={label} type="button" className="button" aria-disabled={playing} onClick={() => wait(minutes)}>
              <Hourglass aria-hidden="true" className="size-4" />
              {`Esperar ${label}`}
            </button>
          ))}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Conversa">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <LetterTable mail={mail} />
      </Panel>
    </LabLayout>
  )
}
