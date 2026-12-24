"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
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
import { isForged } from "@/engines/email/authentication"
import { useIdentity } from "@/hooks/useIdentity"
import { completeMission } from "@/lib/progress"

import CheckTable from "./CheckTable"
import { describeIdentity, VERDICTS } from "./describe-identity"
import LetterHeaders from "./LetterHeaders"

const IdentityStage = dynamic(() => import("@/scenes/lessons/IdentityStage"), { ssr: false })

const PLACES = Object.keys(IDENTITY_PLACES) as IdentityPlace[]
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

  const { title, detail } = current
    ? { title: `${IDENTITY_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeIdentity(identity)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Mensagem recebida" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={VERDICTS.inbox} value={String(tally.inbox)} />
            <Figure label={VERDICTS.spam} value={String(tally.spam)} />
            <Figure label="Recusadas" value={String(tally.rejected)} />
          </dl>
          <h2 className="mb-1 font-display text-lg font-semibold">Cabeçalhos da última</h2>
          <div className="min-h-28">
            <LetterHeaders report={report} />
          </div>
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={MAIL_LEGEND}>
        {(stage) => (
          <IdentityStage
            labels={PLACES.map((id) => ({ id, text: IDENTITY_PLACES[id], settled: id !== "dns" && id !== "forwarder" }))}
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A letter on its way keeps the settings that it left with. */}
        <fieldset disabled={playing} className="contents">
          <ModeSwitch label="Quem envia" options={SENDERS} value={sender} onChange={(id) => configure({ sender: id })} />
          {sender === "eva" ? (
            <>
              <DomainSelect label="De (a Bia lê)" value={author} onChange={(domain) => domain && configure({ author: domain })} />
              <DomainSelect label="Envelope" value={envelope} onChange={(domain) => domain && configure({ envelope: domain })} />
              <DomainSelect label="Assinatura" value={signature} none="nenhuma" onChange={(domain) => configure({ signature: domain })} />
            </>
          ) : (
            <div role="group" aria-label="No caminho" className="flex flex-wrap gap-1.5">
              <button type="button" className="button mode-button" aria-pressed={forwarded} onClick={() => configure({ forwarded: !forwarded })}>
                Encaminhar
              </button>
              <button type="button" className="button mode-button" aria-pressed={footer} onClick={() => configure({ footer: !footer })}>
                Pôr um rodapé
              </button>
            </div>
          )}
          <label className="control">
            <span>Política de casa.example</span>
            <select value={policy} onChange={({ target }) => configure({ policy: target.value as Policy })}>
              {POLICIES.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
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

      <Panel label="Conferência">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <CheckTable report={report} />
      </Panel>
    </LabLayout>
  )
}
