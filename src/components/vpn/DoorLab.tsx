"use client"

import { useEffect, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { ArrowRight, Check, DoorOpen, Trash2, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { ADDRESSES, ASSOCIATIONS, DOOR_COLORS, DOOR_TONES, WEB_KINDS } from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { deliver, discard, next, openWith, START, withWeb, type DoorState } from "@/engines/vpn/door"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { completeMission } from "@/lib/progress"

import { describeDoor } from "./describe-door"

const DoorStage = dynamic(() => import("@/scenes/lessons/DoorStage"), { ssr: false })

/** What each layer of the packet says, as far as it was opened. */
function PacketFields({ packet, opened }: DoorState) {
  const t = useTranslations("vpn-door.lab.packet")
  const rows = [
    [t("outer"), `${packet.outer} → ${ADDRESSES.gateway}`],
    [t("spi"), `${packet.spi}, ${packet.number}`],
    [t("source"), opened ? packet.source : t("sealedSource")],
    [t("destination"), opened ? packet.destination : t("sealedDestination")],
  ]
  return (
    <table className="w-full self-start text-sm">
      <caption className="text-left text-xs text-ink-soft">{t("title")}</caption>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name} className="border-t border-ink/15">
            <th scope="row" className="py-0.5 pr-2 text-left font-normal text-ink-soft">
              {name}
            </th>
            <td className="text-right font-mono text-xs">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const soft = (text: ReactNode) => <span className="text-ink-soft">{text}</span>

/** Agreements of the gateway, each one with the keys that may open the packet. */
function Agreements({ door, onUse }: { door: DoorState, onUse: (spi: string) => void }) {
  const t = useTranslations("vpn-door.lab")
  const { opened, tried, ending } = door
  return (
    <table className="w-full self-start text-sm">
      <caption className="text-left text-xs text-ink-soft">{t("agreements.title")}</caption>
      <thead className="sr-only">
        <tr>
          {(["partner", "source", "destination", "key"] as const).map((name) => (
            <th key={name} scope="col">
              {t(`agreements.${name}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ASSOCIATIONS.map(({ spi, partner, source, destination }) => (
          <tr key={spi} className={`border-t border-ink/15 ${opened?.spi === spi ? "bg-ink/10" : ""}`}>
            <th scope="row" className="py-1 pr-2 text-left font-semibold">
              <span className="block font-mono text-xs">{spi}</span>
              {t(`partners.${partner}`)}
            </th>
            <td className="pr-2 font-mono text-xs">
              <span className="block">{t.rich("agreements.from", { soft, range: source })}</span>
              <span className="block">{t.rich("agreements.to", { soft, range: destination })}</span>
            </td>
            <td className="w-px py-1">
              <button
                type="button"
                className="button"
                aria-label={t("agreements.useKey", { partner })}
                aria-disabled={opened !== null || ending !== null || tried.includes(spi)}
                onClick={() => onUse(spi)}
              >
                {t("agreements.use")}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The latest request, as read by someone connected to the internal network. */
function ColleagueView({ passed }: Pick<DoorState, "passed">) {
  const t = useTranslations("vpn-door.lab.colleague")
  const rows = [
    [t("vpn"), passed ? t("vpnOver") : "–"],
    [t("addresses"), passed ? t("inView") : "–"],
    [t("request"), passed === "http" ? t("requestText") : passed ? t("sealed") : "–"],
  ]
  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">{t("title")}</h2>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name} className="border-t border-ink/15">
              <th scope="row" className="py-0.5 pr-3 text-left font-normal text-ink-soft">
                {name}
              </th>
              <td className="text-right font-mono text-xs">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default function DoorLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("vpn-door.lab")
  const common = useTranslations("common.lesson")
  const [door, setDoor] = useState(START)
  const reducedMotion = useReducedMotion()
  const { count, opened, ending, web, passed, right, delivered, blocked, hidden } = door

  useEffect(() => {
    if (delivered) completeMission("vpn-entrega")
    if (blocked) completeMission("vpn-intruso")
    if (hidden) completeMission("vpn-ultimo-trecho")
  }, [delivered, blocked, hidden])

  const entered = ending === "delivered" || ending === "intruder"
  const mistake = ending === "wasted" || ending === "intruder"
  const labels = [
    { id: "tunnel", text: t("places.tunnel"), settled: false },
    { id: "gateway", text: t("places.gateway"), settled: true },
    { id: "colleague", text: t(`places.${(entered && passed) || "curious"}`), settled: entered },
    { id: "internal", text: t("places.internal"), settled: true },
  ]
  const status = describeDoor(door)
  const partner = ASSOCIATIONS.find(({ spi }) => spi === door.tried.at(-1))?.partner ?? ""

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("network")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={t("right")} value={String(right)} />
            <Figure label={t("seen")} value={String(ending ? count : count - 1)} />
          </dl>
          <ColleagueView passed={passed} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={DOOR_TONES.map((tone) => ({ color: DOOR_COLORS[tone], label: t(`legend.${tone}`) }))}>
        {(stage) => (
          <DoorStage
            labels={labels}
            door={door}
            web={entered && passed ? passed : web}
            reducedMotion={reducedMotion}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch
          label={t("server")}
          options={WEB_KINDS.map((id) => ({ id, label: t(`web.${id}`) }))}
          value={web}
          onChange={(id) => setDoor(withWeb(door, id))}
        />
        <div role="group" aria-label={t("decision")} className="flex flex-wrap gap-1.5">
          {/* One button for both, so that keyboard focus stays in place. */}
          <button
            type="button"
            className="button button-primary"
            aria-disabled={!opened && !ending}
            onClick={() => setDoor(ending ? next(door) : deliver(door))}
          >
            {ending ? <ArrowRight aria-hidden="true" className="size-4" /> : <DoorOpen aria-hidden="true" className="size-4" />}
            {t(ending ? "next" : "deliver")}
          </button>
          <button type="button" className="button" aria-disabled={ending !== null} onClick={() => setDoor(discard(door))}>
            <Trash2 aria-hidden="true" className="size-4" />
            {t("discard")}
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("inspection")}>
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            {ending && !mistake && <Check aria-hidden="true" className="size-5 shrink-0 text-done" />}
            {mistake && <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-danger-soft" />}
            {t(`status.${status}.title`)}
          </h2>
          <p className="text-sm text-ink-soft">{t(`status.${status}.detail`, { partner })}</p>
        </div>
        <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
          <PacketFields {...door} />
          <Agreements door={door} onUse={(spi) => setDoor(openWith(door, spi))} />
        </div>
      </Panel>
    </LabLayout>
  )
}
