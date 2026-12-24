"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Hourglass, Power, RotateCcw } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  addressAt,
  AIR_COLORS,
  DEVICE_IDS,
  DEVICES_AT_HOME,
  DHCP_LEGEND,
  DHCP_NAMES,
  POOL_RANGE,
  TIME_STEP,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { freeAddresses, isSelfAssigned, type HomeState } from "@/engines/wifi/dhcp"
import { useHomeNetwork } from "@/hooks/useHomeNetwork"
import { completeMission } from "@/lib/progress"

import { describeMessage, describeTalk } from "./describe-dhcp"

const AirStage = dynamic(() => import("@/scenes/lessons/AirStage"), { ssr: false })

/** Every address the router may lend, and who has it. */
function LeaseTable({ home }: { home: HomeState }) {
  return (
    <table className="w-full text-sm">
      <caption className="mb-1 text-left font-display text-lg font-semibold">Empréstimos do roteador</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          <th scope="col" className="font-normal">
            Endereço
          </th>
          <th scope="col" className="font-normal">
            Com quem
          </th>
          <th scope="col" className="text-right font-normal">
            Vence em
          </th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: home.pool }, (_, i) => {
          const address = addressAt(i)
          const lease = home.leases.find((candidate) => candidate.address === address)
          const away = lease && home.online[lease.device] !== address
          return (
            <tr key={address} className="border-t border-ink/15">
              <th scope="row" className="py-0.5 text-left font-mono text-xs">
                {address}
              </th>
              <td className={lease ? "" : "text-ink-muted"}>
                {lease ? DEVICES_AT_HOME[lease.device].name + (away ? ", desligado" : "") : "livre"}
              </td>
              <td className="text-right tabular-nums">{lease ? `${lease.expires - home.clock} min` : ""}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export default function DhcpLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, talk, home, rescued, connect, disconnect, wait, resize } = useHomeNetwork()
  const finished = !playing && talk ? talk.messages.length : 0

  useEffect(() => {
    if (finished === 4) completeMission("wifi-endereco")
    if (finished === 2) completeMission("wifi-volta")
    if (rescued) completeMission("wifi-esgotado")
  }, [finished, rescued])

  const labels = [
    { id: "router", text: "Roteador", settled: true },
    ...DEVICE_IDS.map((id) => ({
      id,
      text: `${DEVICES_AT_HOME[id].name}: ${home.online[id] ?? (current?.from === id || current?.to === id ? "0.0.0.0" : "desligado")}`,
      settled: home.online[id] !== undefined || id === current?.from || id === current?.to,
      outcome: isSelfAssigned(home.online[id]) ? "delivered-corrupted" : undefined,
    })),
  ]
  const { title, detail } = current
    ? { title: DHCP_NAMES[current.kind], detail: describeMessage(current) }
    : talk
      ? describeTalk(talk, home)
      : home.clock > 0
        ? {
            title: `Passaram ${home.clock} minutos`,
            detail: "Quem está ligado renova na metade do prazo. O endereço de quem saiu volta a ficar livre no fim.",
          }
        : { title: "Ninguém na rede", detail: "Ligue um aparelho. Ele ainda não sabe nem o próprio endereço." }
  const shown = talk?.messages.slice(0, current ? current.position + 1 : undefined) ?? []

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Empréstimos" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Endereços livres" value={`${freeAddresses(home).length} de ${home.pool}`} />
            <Figure label="Relógio, em min" value={String(home.clock)} />
          </dl>
          <LeaseTable home={home} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={DHCP_LEGEND}>
        {(stage) => (
          <AirStage
            layout="home"
            labels={labels}
            playback={playback}
            current={
              current && {
                from: current.from,
                to: current.to,
                color: AIR_COLORS[current.from === "router" ? "answer" : "ask"],
              }
            }
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <div role="group" aria-label="Aparelhos" className="flex flex-wrap gap-1.5">
          {DEVICE_IDS.map((id) => {
            const address = home.online[id]
            const retry = isSelfAssigned(address)
            const action = retry ? "Tentar de novo" : address ? "Desligar" : "Ligar"
            return (
              <button
                key={id}
                type="button"
                className="button"
                aria-disabled={playing}
                onClick={() => (address && !retry ? disconnect(id) : connect(id))}
              >
                {retry ? (
                  <RotateCcw aria-hidden="true" className="size-4 text-danger-soft" />
                ) : (
                  <Power aria-hidden="true" className={`size-4 ${address ? "text-done" : "text-ink-muted"}`} />
                )}
                {`${action}: ${DEVICES_AT_HOME[id].name}`}
              </button>
            )
          })}
        </div>
        <button type="button" className="button" aria-disabled={playing} onClick={wait}>
          <Hourglass aria-hidden="true" className="size-4" />
          {`Esperar ${TIME_STEP} min`}
        </button>
        <label className="control">
          <span>
            Endereços para emprestar: <strong>{home.pool}</strong>
          </span>
          <input
            type="range"
            {...POOL_RANGE}
            disabled={playing}
            value={home.pool}
            onChange={({ target }) => resize(target.valueAsNumber)}
          />
        </label>
        <SpeedSelect />
      </Panel>

      <Panel label="Conversa">
        <div aria-live="polite" className="mb-2 min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        {/* Room for the four messages, so that the stage above does not resize as they come. */}
        <div className="min-h-26">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-soft">
                <th scope="col" className="font-normal">
                  Mensagem
                </th>
                <th scope="col" className="font-normal">
                  IP de origem
                </th>
                <th scope="col" className="font-normal">
                  IP de destino
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ kind, sourceIp, targetIp }, position) => (
                <tr key={position} className={`border-t border-ink/15 ${position === current?.position ? "text-packet" : ""}`}>
                  <th scope="row" className="text-left font-semibold">
                    {DHCP_NAMES[kind]}
                  </th>
                  <td className="font-mono text-xs">{sourceIp}</td>
                  <td className="font-mono text-xs">{targetIp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </LabLayout>
  )
}
