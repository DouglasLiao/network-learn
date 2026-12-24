"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useFormatter, useTranslations } from "next-intl"
import { Phone, PhoneCall, PhoneOff } from "lucide-react"

import EventText from "@/components/lesson/EventText"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  CALL_COLORS,
  CALL_LEGEND,
  CALLEE,
  CALLEE_FORMATS,
  CALLER_FORMATS,
  PHONE_PLACES,
  type CallParty,
  type FormatsId,
  type PhonePlace,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import type { CallMessage } from "@/engines/voice/call"
import { useCall } from "@/hooks/useCall"
import { completeMission } from "@/lib/progress"

import CallTable from "./CallTable"
import { describeCall } from "./describe-call"

const CallStage = dynamic(() => import("@/scenes/lessons/CallStage"), { ssr: false })

const PLACES = Object.keys(PHONE_PLACES) as PhonePlace[]
const OFF = "off"

export default function CallLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("voice-call.lab")
  const shared = useTranslations("voice-shared.lab")
  const common = useTranslations("common.lesson")
  const format = useFormatter()
  const { playback, playing, current, said, call, next, dial, answer, refuse, hangUp, move, chooseFormats } = useCall()
  const { phase } = call
  const answered = call.answeredAt.length
  // While the phone registers in a new place, it is already there.
  const place = playing ? (next.place ?? call.place) : call.place

  useEffect(() => {
    if (answered > 0) completeMission("voz-atender")
    if (answered > 1) completeMission("voz-mudou")
    if (call.missedFormat) completeMission("voz-formato")
  }, [answered, call.missedFormat])

  const labels = [
    { id: "ana", text: shared("you"), settled: true },
    { id: "sip", text: t("sip"), settled: true },
    ...PLACES.map((id) => ({
      id,
      text: t(`places.${id}.${id === place ? "withBeto" : "name"}`),
      settled: id === place,
    })),
  ]
  const nameOf = (party: CallParty) => (party === "beto" ? "Beto" : party === "sip" ? t("sip") : shared("you"))
  const textOf = (message: CallMessage) => t(`messages.${message}`, { callee: CALLEE })

  const status = describeCall(call, said)
  let title = t(`status.${status}.title`)
  let detail = t(`status.${status}.detail`)
  if (current) {
    title = shared("said", { who: nameOf(current.from), text: textOf(current.message) })
    detail = t(`notes.${current.note}`, { ...current.values, formats: format.list(CALLER_FORMATS, { type: "disjunction" }) })
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("transcript")} className="p-4">
          <Transcript
            lines={said.map(({ from, tone, message }) => ({
              speaker: nameOf(from),
              text: textOf(message),
              color: CALL_COLORS[tone],
            }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={CALL_LEGEND.map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))}>
        {(stage) => (
          <CallStage
            labels={labels}
            place={place}
            ringing={phase === "ringing"}
            talking={phase === "talking"}
            current={current}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* The phone of the callee only changes between calls. */}
        <fieldset disabled={playing || phase !== "idle"} className="contents">
          <label className="control">
            <span>{t("phone")}</span>
            <select
              value={next.place ?? OFF}
              onChange={({ target }) => move(target.value === OFF ? null : (target.value as PhonePlace))}
            >
              {PLACES.map((id) => (
                <option key={id} value={id}>
                  {t(`places.${id}.name`)}
                </option>
              ))}
              <option value={OFF}>{t("off")}</option>
            </select>
          </label>
          <label className="control">
            <span>{t("hisFormats")}</span>
            <select value={next.formats} onChange={({ target }) => chooseFormats(target.value as FormatsId)}>
              {CALLEE_FORMATS.map(({ id }) => (
                <option key={id} value={id}>
                  {t(`formats.${id}`)}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div role="group" aria-label={shared("call")} className="flex flex-wrap gap-1.5">
          {/* The same button all along, so that keyboard focus stays on it. */}
          <button
            type="button"
            className={`button ${phase === "talking" ? "button-danger" : "button-primary"}`}
            aria-disabled={playing}
            onClick={phase === "idle" ? dial : phase === "ringing" ? answer : hangUp}
          >
            {phase === "idle" && <Phone aria-hidden="true" className="size-4" />}
            {phase === "ringing" && <PhoneCall aria-hidden="true" className="size-4" />}
            {phase === "talking" && <PhoneOff aria-hidden="true" className="size-4" />}
            {t(`actions.${phase}`)}
          </button>
          {phase === "ringing" && (
            <>
              <button type="button" className="button" aria-disabled={playing} onClick={refuse}>
                {t("actions.refuse")}
              </button>
              <button type="button" className="button" aria-disabled={playing} onClick={hangUp}>
                {t("actions.giveUp")}
              </button>
            </>
          )}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("conversation")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <EventText name={title} detail={detail} />
        </div>
        <CallTable call={call} />
      </Panel>
    </LabLayout>
  )
}
