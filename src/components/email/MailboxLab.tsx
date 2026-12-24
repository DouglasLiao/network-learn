"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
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
  MAIL_STATUS_COLORS,
  MAIL_STATUSES,
  MAILBOX_PLACES,
  type DeviceId,
  type MailboxPlace,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isMailboxFull, statusOf, subjectOf, type Mail, type MailboxStep } from "@/engines/email/mailbox"
import { useMailbox } from "@/hooks/useMailbox"
import { completeMission } from "@/lib/progress"

import { describeMailbox } from "./describe-mailbox"
import MailList from "./MailList"

const MailboxStage = dynamic(() => import("@/scenes/lessons/MailboxStage"), { ssr: false })

const SMALL_BUTTON = "border-2 px-1.5 text-xs leading-5 font-semibold aria-disabled:opacity-50"

export default function MailboxLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("email-mailbox.lab")
  const shared = useTranslations("email-shared.lab")
  const common = useTranslations("common.lesson")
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
  const valuesOf = ({ values }: MailboxStep) =>
    typeof values?.uid === "number" ? { ...values, subject: t(`subjects.${subjectOf(values.uid)}`) } : values
  const textOf = (step: MailboxStep) => t(`lines.${step.line}.text`, valuesOf(step))
  const { title: titleId, detail: detailId, device } = describeMailbox(mailbox)
  const title = current ? `${t(`places.${current.from}`)}: ${textOf(current)}` : t(`titles.${titleId}`, device && { place: t(`places.${device}`) })
  const detail = current ? t(`lines.${current.line}.detail`, valuesOf(current)) : t(`details.${detailId}`)

  const deviceList = (id: DeviceId) => {
    const { online, mails } = devices[id]
    return (
      <MailList place={id} mails={mails} disabled={playing} onAct={(uid, kind) => act(id, uid, kind)}>
        {!isImap && (
          <button
            type="button"
            className={`${SMALL_BUTTON} border-packet`}
            aria-label={t(`fetchOn.${id}`)}
            aria-disabled={playing || !online}
            onClick={() => download(id)}
          >
            {t("fetch")}
          </button>
        )}
        <button
          type="button"
          className={`${SMALL_BUTTON} ${online ? "border-ink" : "border-danger bg-danger text-night"}`}
          aria-label={t(`${online ? "disconnect" : "connect"}.${id}`)}
          aria-disabled={playing}
          onClick={() => toggleOnline(id)}
        >
          {t(online ? "online" : "offline")}
        </button>
      </MailList>
    )
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("transcript")} className="p-4">
          <Transcript
            lines={said.map((step) => ({ speaker: t(`places.${step.from}`), text: textOf(step), color: MAIL_COLORS[step.tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={MAIL_STATUSES.map((id) => ({ color: MAIL_STATUS_COLORS[id], label: t(`marks.${id}`) }))}>
        {(stage) => (
          <MailboxStage
            labels={MAILBOX_PLACES.map((id) => ({
              id,
              text: isOffline(id) ? t("offlinePlace", { place: t(`places.${id}`) }) : t(`places.${id}`),
              settled: true,
              outcome: isOffline(id) ? "delivered-corrupted" : undefined,
            }))}
            piles={MAILBOX_PLACES.map((at) => ({ at, letters: mailsAt(at).map((mail) => MAIL_STATUS_COLORS[statusOf(mail)]) }))}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("protocol")}
            options={ACCESS_PROTOCOLS.map((id) => ({ id, label: t(`protocols.${id}`) }))}
            value={protocol}
            onChange={begin}
          />
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing || full} onClick={arrive}>
          <MailIcon aria-hidden="true" className="size-4" />
          {t("arrive")}
        </button>
        <button type="button" className="button" aria-disabled={playing} onClick={() => begin(protocol)}>
          <RotateCcw aria-hidden="true" className="size-4" />
          {shared("startOver")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("mailboxes")}>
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
