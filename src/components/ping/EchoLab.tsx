"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Check, Send, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { ECHO_FIELDS, ECHO_LEGEND, type EchoFieldId } from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { checksumOf, REQUEST } from "@/engines/ping/echo"
import { useEcho } from "@/hooks/useEcho"
import { completeMission } from "@/lib/progress"

import { describeLeg, VERDICTS } from "./describe"
import EchoBytes from "./EchoBytes"

const PingStage = dynamic(() => import("@/scenes/lessons/PingStage"), { ssr: false })

const asHex = (value: number) => `0x${value.toString(16).padStart(4, "0")}`

export default function EchoLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, changes, reply, verdicts, verdict, choose, send } = useEcho()

  useEffect(() => {
    if (verdict === "accepted") completeMission("ping-resposta")
    if (verdict === "stranger") completeMission("ping-estranho")
    // Everything else has to be right.
    const onlyChecksum = changes.size === 2 && changes.has("addresses") && changes.has("type")
    if (verdict === "damaged" && onlyChecksum) completeMission("ping-soma")
  }, [changes, verdict])

  const { title, detail } = current
    ? describeLeg(current)
    : verdict
      ? VERDICTS[verdict]
      : { title: "Chegou um pedido de eco", detail: "Você é o sistema operacional do servidor. Decida o que muda na resposta." }

  const options = (id: EchoFieldId, keep: string, change: string) =>
    [
      { text: keep, value: false },
      { text: change, value: true },
    ].map(({ text, value }) => (
      <label key={text} className="flex min-h-7 cursor-pointer items-center gap-1.5">
        <input
          type="radio"
          name={`eco-${id}`}
          className="size-4 accent-packet"
          checked={changes.has(id) === value}
          onChange={() => choose(id, value)}
        />
        {text}
      </label>
    ))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Bytes da mensagem" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Respostas enviadas" value={String(verdicts.length)} />
            <Figure label="Aceitas" value={String(verdicts.filter((result) => result === "accepted").length)} />
            <Figure label="Checksum da resposta" value={asHex(checksumOf(reply))} />
          </dl>
          <EchoBytes reply={reply} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={ECHO_LEGEND}>
        {(stage) => <PingStage playback={playback} current={current} {...stage} />}
      </LessonStage>

      <Panel label="Resposta">
        <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
          <div aria-live="polite" className="min-h-16 min-w-0 flex-1 basis-80">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
              {verdict === "accepted" && <Check aria-hidden="true" className="size-5 shrink-0 text-done" />}
              {verdict && verdict !== "accepted" && (
                <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-danger-soft" />
              )}
              {title}
            </h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <button type="button" className="button button-primary" aria-disabled={playing} onClick={send}>
              <Send aria-hidden="true" className="size-4" />
              Enviar resposta
            </button>
            <SpeedSelect />
          </div>
        </div>
        <div className="grid gap-x-6 text-sm sm:grid-cols-2">
          {ECHO_FIELDS.map(({ id, name, request, keep, change }) => (
            <fieldset key={id} disabled={playing} className="border-t border-ink/15 py-1">
              <legend className="float-left w-full">
                <strong>{name}</strong>{" "}
                <span className="font-mono text-xs text-ink-soft">
                  {id === "checksum" ? asHex(checksumOf(REQUEST)) : request}
                </span>
              </legend>
              <div className="clear-both flex flex-wrap gap-x-4">{options(id, keep, change)}</div>
            </fieldset>
          ))}
        </div>
      </Panel>
    </LabLayout>
  )
}
