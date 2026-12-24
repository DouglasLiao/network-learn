"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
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
  type NeighborTarget,
} from "@/constants/ping"
import type { Mission } from "@/content/lessons"
import { findingsOf } from "@/engines/ping/neighbors"
import { useNeighbors } from "@/hooks/useNeighbors"
import { useNeighborName } from "@/hooks/useNeighborName"
import { completeMission } from "@/lib/progress"

import NeighborEvent from "./NeighborEvent"
import { FrameFields, NeighborTable } from "./NeighborPanels"

const PingFlowStage = dynamic(() => import("@/scenes/lessons/PingFlowStage"), { ssr: false })

const TV_OFF = ["tv"]

export default function NeighborsLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("ping-neighbor.lab")
  const shared = useTranslations("ping-shared.lab")
  const common = useTranslations("common.lesson")
  const nameOf = useNeighborName()
  const { playback, playing, current, said, state, send, wait, toggleTv } = useNeighbors()
  const [target, setTarget] = useState<NeighborTarget>("tv")
  const { pings, tvOn } = state

  useEffect(() => {
    const { saved, shared, bothSilences } = findingsOf(pings)
    if (saved) completeMission("ping-arp-lembranca")
    if (shared) completeMission("ping-arp-roteador")
    if (bothSilences) completeMission("ping-arp-desligada")
  }, [pings])

  const labels = LAN_PLACES.map((id) => ({
    id,
    text: id === "tv" && !tvOn ? t("tvOff") : nameOf(id),
    settled: id !== "tv" || tvOn,
  }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("table")} className="p-4">
          <NeighborTable state={state} />
        </Panel>
      }
    >
      <LessonStage
        missions={missions}
        legend={NEIGHBOR_LEGEND.map(({ color, id }) => ({ color, label: t(`legend.${id}`) }))}
      >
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

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          {shared("target")}
          <select value={target} disabled={playing} onChange={(event) => setTarget(event.target.value as NeighborTarget)}>
            {NEIGHBOR_TARGET_IDS.map((id) => (
              <option key={id} value={id}>
                {`${nameOf(id)}, ${NEIGHBOR_TARGETS[id]}`}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={() => send(target)}>
          <Send aria-hidden="true" className="size-4" />
          {shared("sendPing")}
        </button>
        <button type="button" className="button" aria-disabled={playing} onClick={toggleTv}>
          <Power aria-hidden="true" className="size-4" />
          {t(tvOn ? "turnOff" : "turnOn")}
        </button>
        <button type="button" className="button" aria-disabled={playing} onClick={() => wait(ARP_LIFETIME)}>
          <Clock aria-hidden="true" className="size-4" />
          {t("wait")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={shared("conversation")} className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-20">
          <NeighborEvent current={current} latest={pings.at(-1)} />
        </div>
        <FrameFields frame={said.at(-1)?.frame} />
      </Panel>
    </LabLayout>
  )
}
