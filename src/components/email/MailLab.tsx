"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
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
  RECIPIENTS,
  TIME_STEPS,
  type MailPlace,
  type RecipientId,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isQueueFull, type MailStep } from "@/engines/email/mail"
import { useMail } from "@/hooks/useMail"
import { completeMission } from "@/lib/progress"

import { describeMail, formatMinutes } from "./describe-mail"
import LetterTable from "./LetterTable"

const MailStage = dynamic(() => import("@/scenes/lessons/MailStage"), { ssr: false })

export default function MailLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("email-mail.lab")
  const shared = useTranslations("email-shared.lab")
  const common = useTranslations("common.lesson")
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
    { id: "ana", text: shared("places.ana"), settled: true },
    { id: "outbox", text: shared("queued", { place: shared("places.outbox"), count: mail.queue.length }), settled: true },
    { id: "dns", text: shared("places.dns"), settled: talking("dns") },
    {
      id: "inbox",
      text: mail.online ? shared("places.inbox") : t("serverDown", { place: shared("places.inbox") }),
      settled: true,
      outcome: mail.online ? undefined : "delivered-corrupted",
    },
  ]
  const textOf = ({ line, values }: MailStep) => t(`lines.${line}.text`, values)
  const last = said.at(-1)
  const cameBack = !current && last?.to === "ana" && last.tone === "error"
  const told = current ?? (cameBack ? last : undefined)
  const { id, values } = describeMail(mail, said.length > 0)
  const title = current
    ? `${shared(`places.${current.from}`)}: ${textOf(current)}`
    : cameBack
      ? t("cameBack")
      : t(`status.${id}.title`, values)
  const detail = told ? t(`lines.${told.line}.detail`, told.values) : t(`status.${id}.detail`, values)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("transcript")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={shared("inMailbox")} value={String(mail.inbox.length)} />
            <Figure label={t("returned")} value={String(mail.returned.length)} />
            <Figure label={t("clock")} value={formatMinutes(mail.clock)} />
          </dl>
          <Transcript
            lines={said.map((step) => ({ speaker: shared(`places.${step.from}`), text: textOf(step), color: MAIL_COLORS[step.tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={MAIL_LEGEND.map(({ id, color }) => ({ color, label: shared(`legend.${id}`) }))}>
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

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          <span>{t("to")}</span>
          <select disabled={playing} value={recipient} onChange={({ target }) => setRecipient(target.value as RecipientId)}>
            {RECIPIENTS.map(({ id, address, exists }) => (
              <option key={id} value={id}>
                {exists ? address : t("typo", { address })}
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
          {common("send")}
        </button>
        <button
          type="button"
          className={`button ${mail.online ? "" : "button-danger"}`}
          aria-disabled={playing}
          onClick={toggleServer}
        >
          <Power aria-hidden="true" className="size-4" />
          {t(mail.online ? "takeDown" : "bringUp")}
        </button>
        <div role="group" aria-label={t("time")} className="flex flex-wrap gap-1.5">
          {TIME_STEPS.map(({ id, minutes }) => (
            <button key={id} type="button" className="button" aria-disabled={playing} onClick={() => wait(minutes)}>
              <Hourglass aria-hidden="true" className="size-4" />
              {t(`wait.${id}`)}
            </button>
          ))}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("conversation")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <LetterTable mail={mail} />
      </Panel>
    </LabLayout>
  )
}
