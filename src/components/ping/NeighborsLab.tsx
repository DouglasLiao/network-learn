"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Clock, Power, Send } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  ARP_LIFETIME,
  LAN_PLACES,
  NEIGHBOR_LEGEND,
  NEIGHBOR_TARGET_IDS,
  NEIGHBOR_TARGETS,
  type LanPlace,
  type NeighborTarget,
} from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { findingsOf } from "@/engines/ping/neighbors"
import { useNeighbors } from "@/hooks/useNeighbors"
import { completeMission } from "@/lib/progress"

import { describePing, NEIGHBORS_READY } from "./describe-neighbors"
import { FrameFields, NeighborTable } from "./NeighborPanels"

const PingFlowStage = dynamic(() => import("@/scenes/lessons/PingFlowStage"), { ssr: false })

const PLACES = Object.keys(LAN_PLACES) as LanPlace[]
const TV_OFF = ["tv"]

export default function NeighborsLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, said, state, send, wait, toggleTv } = useNeighbors()
  const [target, setTarget] = useState<NeighborTarget>("tv")
  const { pings, tvOn } = state

  useEffect(() => {
    const { saved, shared, bothSilences } = findingsOf(pings)
    if (saved) completeMission("ping-arp-lembranca")
    if (shared) completeMission("ping-arp-roteador")
    if (bothSilences) completeMission("ping-arp-desligada")
  }, [pings])

  const labels = PLACES.map((id) => ({
    id,
    text: id === "tv" && !tvOn ? "TV desligada" : LAN_PLACES[id],
    settled: id !== "tv" || tvOn,
  }))
  const latest = pings.at(-1)
  const { title, detail } = current ?? (latest ? describePing(latest) : NEIGHBORS_READY)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Tabela" className="p-4">
          <NeighborTable state={state} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={NEIGHBOR_LEGEND}>
        {(stage) => (
          <PingFlowStage
            layout="lan"
            labels={labels}
            off={tvOn ? undefined : TV_OFF}
            flights={current?.flights}
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          Alvo
          <select value={target} disabled={playing} onChange={(event) => setTarget(event.target.value as NeighborTarget)}>
            {NEIGHBOR_TARGET_IDS.map((id) => (
              <option key={id} value={id}>
                {`${NEIGHBOR_TARGETS[id].name}, ${NEIGHBOR_TARGETS[id].address}`}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => send(target)}>
          <Send aria-hidden="true" className="size-4" />
          Enviar ping
        </button>
        <button type="button" className="button" aria-disabled={playing} onClick={toggleTv}>
          <Power aria-hidden="true" className="size-4" />
          {tvOn ? "Desligar a TV" : "Ligar a TV"}
        </button>
        <button type="button" className="button" aria-disabled={playing} onClick={() => wait(ARP_LIFETIME)}>
          <Clock aria-hidden="true" className="size-4" />
          Esperar 1 minuto
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Conversa" className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-20">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <FrameFields frame={said.at(-1)?.frame} />
      </Panel>
    </LabLayout>
  )
}
