"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { RotateCcw, Send } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import type { Tab } from "@/components/lesson/Tabs"
import { BROADCAST, HOSTS, LINK_LEGEND, type HostId } from "@/constants/link"
import type { Mission } from "@/content/lessons"
import { corrupt } from "@/engines/link/crc"
import { addressOf, NO_ERROR, portOf, SENT } from "@/engines/link/lesson-frame"
import { useSwitchedLan } from "@/hooks/useSwitchedLan"
import { completeMission } from "@/lib/progress"

import CrcPanel from "./CrcPanel"
import { describeEvent } from "./describe-event"

const LinkStage = dynamic(() => import("@/scenes/lessons/LinkStage"), { ssr: false })

export default function LinkLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { lan, state, busy, send, restartSwitch } = useSwitchedLan()
  const [source, setSource] = useState<HostId>("A")
  const [destination, setDestination] = useState<HostId | typeof BROADCAST>("C")
  const [error, setError] = useState(NO_ERROR)

  const { table, outcomes, lastEvent, forwarded, flooded, rejected, delivered, undetected } = state
  useEffect(() => {
    if (forwarded > 0) completeMission("enlace-porta-unica")
    if (rejected > 0) completeMission("enlace-corrompido")
    if (undetected > 0) completeMission("enlace-despercebido")
  }, [forwarded, rejected, undetected])

  const chooseSource = (next: HostId) => {
    // Choosing the destination as the source turns the conversation around.
    if (next === destination) setDestination(source)
    setSource(next)
  }

  const sendFrame = () => send({ source, destination, bits: corrupt(SENT, error), corrupted: error !== NO_ERROR })

  const event = describeEvent(lastEvent)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Verificação de erros" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Entregues" value={String(delivered)} />
            <Figure label="Enviados a todas as portas" value={String(flooded)} />
            <Figure label="Descartados" value={String(rejected)} />
          </dl>
          <CrcPanel error={error} onChange={setError} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={LINK_LEGEND}>
        {(stage) => <LinkStage lan={lan} outcomes={outcomes} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          De
          <select value={source} onChange={({ target }) => chooseSource(target.value as HostId)}>
            {HOSTS.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <label className="control">
          Para
          <select value={destination} onChange={({ target }) => setDestination(target.value as typeof destination)}>
            {HOSTS.filter((id) => id !== source).map((id) => (
              <option key={id}>{id}</option>
            ))}
            <option value={BROADCAST}>Todos (broadcast)</option>
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={busy} onClick={sendFrame}>
          <Send aria-hidden="true" className="size-4" />
          Enviar quadro
        </button>
        <button type="button" className="button" onClick={restartSwitch}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Reiniciar switch
        </button>
      </Panel>

      <Panel label="Tabela do switch">
        <div aria-live="polite" className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-xl font-semibold">{event.name}</h2>
          <p className="text-sm text-ink-soft">{event.detail}</p>
        </div>
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {HOSTS.map((id) => (
            <li
              key={id}
              className={`border-2 px-2 py-1 text-sm ${id in table ? "border-packet" : "border-ink/25 text-ink-soft"}`}
            >
              {`Porta ${portOf(id)}`}
              <span className="block font-mono text-xs">{id in table ? addressOf(id) : "desconhecido"}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </LabLayout>
  )
}
