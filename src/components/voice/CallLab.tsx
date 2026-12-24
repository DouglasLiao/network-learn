"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Phone, PhoneCall, PhoneOff } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  CALL_COLORS,
  CALL_LEGEND,
  CALL_PARTIES,
  CALLEE_FORMATS,
  PHONE_PLACES,
  type FormatsId,
  type PhonePlace,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { useCall } from "@/hooks/useCall"
import { completeMission } from "@/lib/progress"

import CallTable from "./CallTable"
import { describeCall } from "./describe-call"

const CallStage = dynamic(() => import("@/scenes/lessons/CallStage"), { ssr: false })

const PLACES = Object.keys(PHONE_PLACES) as PhonePlace[]
const OFF = "off"

export default function CallLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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
    { id: "ana", text: CALL_PARTIES.ana, settled: true },
    { id: "sip", text: CALL_PARTIES.sip, settled: true },
    ...PLACES.map((id) => ({
      id,
      text: id === place ? `Beto, ${PHONE_PLACES[id].short}` : PHONE_PLACES[id].name,
      settled: id === place,
    })),
  ]
  const { title, detail } = current
    ? { title: `${CALL_PARTIES[current.from]}: ${current.text}`, detail: current.detail }
    : describeCall(call, said)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <Transcript
            lines={said.map(({ from, tone, text }) => ({ speaker: CALL_PARTIES[from], text, color: CALL_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={CALL_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* The phone of the callee only changes between calls. */}
        <fieldset disabled={playing || phase !== "idle"} className="contents">
          <label className="control">
            <span>Telefone do Beto</span>
            <select
              value={next.place ?? OFF}
              onChange={({ target }) => move(target.value === OFF ? null : (target.value as PhonePlace))}
            >
              {PLACES.map((id) => (
                <option key={id} value={id}>
                  {PHONE_PLACES[id].name}
                </option>
              ))}
              <option value={OFF}>Desligado</option>
            </select>
          </label>
          <label className="control">
            <span>Formatos dele</span>
            <select value={next.formats} onChange={({ target }) => chooseFormats(target.value as FormatsId)}>
              {CALLEE_FORMATS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <div role="group" aria-label="Ligação" className="flex flex-wrap gap-1.5">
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
            {phase === "idle" ? "Ligar" : phase === "ringing" ? "Beto atende" : "Desligar"}
          </button>
          {phase === "ringing" && (
            <>
              <button type="button" className="button" aria-disabled={playing} onClick={refuse}>
                Beto recusa
              </button>
              <button type="button" className="button" aria-disabled={playing} onClick={hangUp}>
                Você desiste
              </button>
            </>
          )}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Conversa">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <CallTable call={call} />
      </Panel>
    </LabLayout>
  )
}
