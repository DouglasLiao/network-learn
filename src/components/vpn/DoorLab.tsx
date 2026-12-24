"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowRight, Check, DoorOpen, Trash2, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { ADDRESSES, ASSOCIATIONS, DOOR_LEGEND, WEB_KINDS, WEB_REQUEST } from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { deliver, discard, next, openWith, START, withWeb, type DoorState } from "@/engines/vpn/door"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { completeMission } from "@/lib/progress"

import { describeDoor } from "./describe-door"

const DoorStage = dynamic(() => import("@/scenes/lessons/DoorStage"), { ssr: false })

/** What each layer of the packet says, as far as it was opened. */
function PacketFields({ packet, opened }: DoorState) {
  const rows = [
    ["IP de fora", `${packet.outer} → ${ADDRESSES.gateway}`],
    ["SPI e número", `${packet.spi}, ${packet.number}`],
    ["Origem de dentro", opened ? packet.source : "cifrada"],
    ["Destino de dentro", opened ? packet.destination : "cifrado"],
  ]
  return (
    <table className="w-full self-start text-sm">
      <caption className="text-left text-xs text-ink-soft">O pacote</caption>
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

/** Agreements of the gateway, each one with the keys that may open the packet. */
function Agreements({ door, onUse }: { door: DoorState, onUse: (spi: string) => void }) {
  const { opened, tried, ending } = door
  return (
    <table className="w-full self-start text-sm">
      <caption className="text-left text-xs text-ink-soft">Os acordos do gateway</caption>
      <thead className="sr-only">
        <tr>
          {["SPI e parceiro", "Origem permitida", "Destino permitido", "Chave"].map((name) => (
            <th key={name} scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ASSOCIATIONS.map(({ spi, partner, source, destination }) => (
          <tr key={spi} className={`border-t border-ink/15 ${opened?.spi === spi ? "bg-ink/10" : ""}`}>
            <th scope="row" className="py-1 pr-2 text-left font-semibold">
              <span className="block font-mono text-xs">{spi}</span>
              {partner}
            </th>
            <td className="pr-2 font-mono text-xs">
              <span className="block">
                <span className="text-ink-soft">de </span>
                {source}
              </span>
              <span className="block">
                <span className="text-ink-soft">a </span>
                {destination}
              </span>
            </td>
            <td className="w-px py-1">
              <button
                type="button"
                className="button"
                aria-label={`Usar a chave de ${partner}`}
                aria-disabled={opened !== null || ending !== null || tried.includes(spi)}
                onClick={() => onUse(spi)}
              >
                Usar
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
  const rows = [
    ["VPN", passed ? "acabou no gateway" : "–"],
    ["Endereços", passed ? "à vista" : "–"],
    ["Pedido", passed === "http" ? WEB_REQUEST : passed ? "cifrado" : "–"],
  ]
  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">O que o colega viu passar</h2>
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
    { id: "tunnel", text: "Fim do túnel", settled: false },
    { id: "gateway", text: "Gateway da empresa", settled: true },
    { id: "colleague", text: entered ? (passed === "http" ? "Colega: leu tudo" : "Colega: só viu endereços") : "Colega curioso", settled: entered },
    { id: "internal", text: "Servidor interno", settled: true },
  ]
  const { title, detail } = describeDoor(door)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Rede interna" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Decisões certas" value={String(right)} />
            <Figure label="Pacotes vistos" value={String(ending ? count : count - 1)} />
          </dl>
          <ColleagueView passed={passed} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={DOOR_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label="Servidor interno" options={WEB_KINDS} value={web} onChange={(id) => setDoor(withWeb(door, id))} />
        <div role="group" aria-label="Decisão" className="flex flex-wrap gap-1.5">
          {/* One button for both, so that keyboard focus stays in place. */}
          <button
            type="button"
            className="button button-primary"
            aria-disabled={!opened && !ending}
            onClick={() => setDoor(ending ? next(door) : deliver(door))}
          >
            {ending ? <ArrowRight aria-hidden="true" className="size-4" /> : <DoorOpen aria-hidden="true" className="size-4" />}
            {ending ? "Próximo pacote" : "Entregar"}
          </button>
          <button type="button" className="button" aria-disabled={ending !== null} onClick={() => setDoor(discard(door))}>
            <Trash2 aria-hidden="true" className="size-4" />
            Descartar
          </button>
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Inspeção">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            {ending && !mistake && <Check aria-hidden="true" className="size-5 shrink-0 text-done" />}
            {mistake && <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-danger-soft" />}
            {title}
          </h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
          <PacketFields {...door} />
          <Agreements door={door} onUse={(spi) => setDoor(openWith(door, spi))} />
        </div>
      </Panel>
    </LabLayout>
  )
}
