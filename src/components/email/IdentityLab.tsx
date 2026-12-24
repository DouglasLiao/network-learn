"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  HOME_DOMAIN,
  IDENTITY_PLACES,
  MAIL_LEGEND,
  POLICIES,
  SENDER_DOMAINS,
  SENDERS,
  type IdentityPlace,
  type Policy,
  type SenderDomain,
} from "@/constants/email"
import type { Mission } from "@/content/lessons"
import { isForged, type IdentityStep } from "@/engines/email/authentication"
import { useIdentity } from "@/hooks/useIdentity"
import { completeMission } from "@/lib/progress"

import CheckTable from "./CheckTable"
import { describeIdentity } from "./describe-identity"
import LetterHeaders from "./LetterHeaders"

const IdentityStage = dynamic(() => import("@/scenes/lessons/IdentityStage"), { ssr: false })

/** Value of a choice without a domain, since an option of a list is always text. */
const NO_SIGNATURE = "none"

function DomainSelect({ label, value, none, onChange }: {
  label: string
  value: SenderDomain | null
  /** Text of the option without a domain, where there is one. */
  none?: string
  onChange: (domain: SenderDomain | null) => void
}) {
  return (
    <label className="control">
      <span>{label}</span>
      <select value={value ?? NO_SIGNATURE} onChange={({ target }) => onChange(target.value === NO_SIGNATURE ? null : (target.value as SenderDomain))}>
        {none && <option value={NO_SIGNATURE}>{none}</option>}
        {SENDER_DOMAINS.map((domain) => (
          <option key={domain} value={domain}>
            {domain}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function IdentityLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("email-identity.lab")
  const shared = useTranslations("email-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, identity, send, configure } = useIdentity()
  const { settings, report, tally } = identity
  const { sender, forwarded, footer, author, envelope, signature, policy } = settings

  useEffect(() => {
    if (!report) return
    const { spf, dkim, passed, verdict } = report
    if (isForged(settings) && spf.result === "pass" && verdict === "rejected") completeMission("email-falsa-barrada")
    if (settings.sender === "ana" && spf.result === "fail" && dkim.result === "pass" && passed) completeMission("email-encaminhada")
    if (settings.sender === "ana" && verdict !== "inbox") completeMission("email-honesta-barrada")
  }, [report, settings])

  const nameOf = (place: IdentityPlace) =>
    place === "dns" ? shared("places.dns") : place === "gate" ? shared("places.inbox") : t(`places.${place}`)
  const textOf = ({ line, values }: IdentityStep) => t(`lines.${line}.text`, values)
  const status = describeIdentity(identity)
  const title = current ? `${nameOf(current.from)}: ${textOf(current)}` : t(`titles.${status.title}`)
  const detail = current ? t(`lines.${current.line}.detail`, current.values) : t(`details.${status.detail}`)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("received")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={t("tally.inbox")} value={String(tally.inbox)} />
            <Figure label={t("tally.spam")} value={String(tally.spam)} />
            <Figure label={t("tally.rejected")} value={String(tally.rejected)} />
          </dl>
          <h2 className="mb-1 font-display text-lg font-semibold">{t("headers.title")}</h2>
          <div className="min-h-28">
            <LetterHeaders report={report} />
          </div>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={MAIL_LEGEND.map(({ id, color }) => ({ color, label: shared(`legend.${id}`) }))}>
        {(stage) => (
          <IdentityStage
            labels={IDENTITY_PLACES.map((id) => ({ id, text: nameOf(id), settled: id !== "dns" && id !== "forwarder" }))}
            piles={[
              { at: "inbox", letters: Array.from({ length: tally.inbox }, () => undefined) },
              { at: "spam", letters: Array.from({ length: tally.spam }, () => "danger") },
            ]}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A letter on its way keeps the settings that it left with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("sentBy")}
            options={SENDERS.map((id) => ({ id, label: t(`senders.${id}`) }))}
            value={sender}
            onChange={(id) => configure({ sender: id })}
          />
          {sender === "eva" ? (
            <>
              <DomainSelect label={t("author")} value={author} onChange={(domain) => domain && configure({ author: domain })} />
              <DomainSelect label={t("envelope")} value={envelope} onChange={(domain) => domain && configure({ envelope: domain })} />
              <DomainSelect label={t("signature")} value={signature} none={t("noSignature")} onChange={(domain) => configure({ signature: domain })} />
            </>
          ) : (
            <div role="group" aria-label={t("onTheWay")} className="flex flex-wrap gap-1.5">
              <button type="button" className="button mode-button" aria-pressed={forwarded} onClick={() => configure({ forwarded: !forwarded })}>
                {t("forward")}
              </button>
              <button type="button" className="button mode-button" aria-pressed={footer} onClick={() => configure({ footer: !footer })}>
                {t("footer")}
              </button>
            </div>
          )}
          <label className="control">
            <span>{t("policy", { domain: HOME_DOMAIN })}</span>
            <select value={policy} onChange={({ target }) => configure({ policy: target.value as Policy })}>
              {POLICIES.map((id) => (
                <option key={id} value={id}>
                  {t(`policies.${id}`)}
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

      <Panel label={t("checks")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <CheckTable report={report} />
      </Panel>
    </LabLayout>
  )
}
