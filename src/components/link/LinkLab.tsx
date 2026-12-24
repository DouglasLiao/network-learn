"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { RotateCcw, Send, Zap } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { BROADCAST, BUS_LEGEND, HOSTS, LINK_LEGEND, LINK_MODES, type HostId, type LinkMode } from "@/constants/link"
import type { Mission } from "@/content/lessons"
import { corrupt } from "@/engines/link/crc"
import { NO_ERROR, SENT } from "@/engines/link/lesson-frame"
import { useSharedMedium } from "@/hooks/useSharedMedium"
import { useSwitchedLan } from "@/hooks/useSwitchedLan"
import { completeMission } from "@/lib/progress"

import BackoffPanel from "./BackoffPanel"
import CrcPanel from "./CrcPanel"
import { describeEvent } from "./describe-event"
import { describeMedium } from "./describe-medium"
import { PortList, StationList } from "./lists"

const BusStage = dynamic(() => import("@/scenes/lessons/BusStage"), { ssr: false })
const LinkStage = dynamic(() => import("@/scenes/lessons/LinkStage"), { ssr: false })

export default function LinkLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const [mode, setMode] = useState<LinkMode>("switch")
  const onBus = mode === "bus"
  const bus = useSharedMedium(onBus)
  const { lan, state, busy, send, restartSwitch } = useSwitchedLan()
  const [source, setSource] = useState<HostId>("A")
  const [destination, setDestination] = useState<HostId | typeof BROADCAST>("C")
  const [error, setError] = useState(NO_ERROR)

  const { table, outcomes, lastEvent, flooded, rejected, delivered } = state
  useEffect(() => {
    if (HOSTS.every((id) => id in table)) completeMission("enlace-tabela")
    if (rejected > 0) completeMission("enlace-corrompido")
    if (bus.state.recovered >= 2) completeMission("enlace-colisao")
  }, [bus.state.recovered, rejected, table])

  const chooseSource = (next: HostId) => {
    // Choosing the destination as the source turns the conversation around.
    if (next === destination) setDestination(source)
    setSource(next)
  }

  const sendFrame = () => send({ source, destination, bits: corrupt(SENT, error), corrupted: error !== NO_ERROR })

  /** The farther the two computers are, the longer they take to notice each other. */
  const forceCollision = () => bus.send(source, source === "D" ? "A" : "D")

  const event = onBus ? describeMedium(bus.state) : describeEvent(lastEvent)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        onBus ? (
          <Panel label="Colisões" className="p-4">
            <BackoffPanel state={bus.state} />
          </Panel>
        ) : (
          <Panel label="Verificação de erros" className="p-4">
            <dl className="mb-3 flex gap-6">
              <Figure label="Entregues" value={String(delivered)} />
              <Figure label="Enviados a todas as portas" value={String(flooded)} />
              <Figure label="Descartados" value={String(rejected)} />
            </dl>
            <CrcPanel error={error} onChange={setError} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={onBus ? BUS_LEGEND : LINK_LEGEND}>
        {(stage) =>
          onBus ? (
            <BusStage medium={bus.medium} stations={bus.state.stations} {...stage} />
          ) : (
            <LinkStage lan={lan} outcomes={outcomes} {...stage} />
          )
        }
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label="Rede" options={LINK_MODES} value={mode} onChange={setMode} />
        <label className="control">
          De
          <select value={source} onChange={({ target }) => chooseSource(target.value as HostId)}>
            {HOSTS.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        {!onBus && (
          <label className="control">
            Para
            <select value={destination} onChange={({ target }) => setDestination(target.value as typeof destination)}>
              {HOSTS.filter((id) => id !== source).map((id) => (
                <option key={id}>{id}</option>
              ))}
              <option value={BROADCAST}>Todos (broadcast)</option>
            </select>
          </label>
        )}
        <button type="button" className="button button-primary" aria-disabled={!onBus && busy} onClick={() => (onBus ? bus.send(source) : sendFrame())}>
          <Send aria-hidden="true" className="size-4" />
          Enviar quadro
        </button>
        {onBus && (
          <button type="button" className="button" onClick={forceCollision}>
            <Zap aria-hidden="true" className="size-4" />
            Forçar colisão
          </button>
        )}
        <button type="button" className="button" onClick={onBus ? bus.restart : restartSwitch}>
          <RotateCcw aria-hidden="true" className="size-4" />
          {onBus ? "Reiniciar" : "Reiniciar tabela MAC"}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={onBus ? "Estado do cabo" : "Tabela do switch"}>
        <div aria-live="polite" className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-xl font-semibold">{event.name}</h2>
          <p className="text-sm text-ink-soft">{event.detail}</p>
        </div>
        {onBus ? <StationList stations={bus.state.stations} /> : <PortList table={table} />}
      </Panel>
    </LabLayout>
  )
}
