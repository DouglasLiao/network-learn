"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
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
  DHCP_LEGEND,
  LEASE_TIME,
  POOL_RANGE,
  ROUTER_ADDRESS,
  TIME_STEP,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
import { BROADCAST, freeAddresses, isSelfAssigned, type HomeState } from "@/engines/wifi/dhcp"
import { useHomeNetwork } from "@/hooks/useHomeNetwork"
import { completeMission } from "@/lib/progress"

import { describeTalk } from "./describe-dhcp"

const AirStage = dynamic(() => import("@/scenes/lessons/AirStage"), { ssr: false })

/** Every address the router may lend, and who has it. */
function LeaseTable({ home }: { home: HomeState }) {
  const t = useTranslations("wifi-dhcp.lab.leases")
  const devices = useTranslations("wifi-dhcp.lab.devices")
  return (
    <table className="w-full text-sm">
      <caption className="mb-1 text-left font-display text-lg font-semibold">{t("caption")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          <th scope="col" className="font-normal">
            {t("address")}
          </th>
          <th scope="col" className="font-normal">
            {t("holder")}
          </th>
          <th scope="col" className="text-right font-normal">
            {t("expires")}
          </th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: home.pool }, (_, i) => {
          const address = addressAt(i)
          const lease = home.leases.find((candidate) => candidate.address === address)
          const holder = lease && devices(lease.device)
          const away = lease && home.online[lease.device] !== address
          return (
            <tr key={address} className="border-t border-ink/15">
              <th scope="row" className="py-0.5 text-left font-mono text-xs">
                {address}
              </th>
              <td className={lease ? "" : "text-ink-muted"}>
                {holder ? (away ? t("away", { device: holder }) : holder) : t("free")}
              </td>
              <td className="text-right tabular-nums">{lease && t("minutes", { minutes: lease.expires - home.clock })}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export default function DhcpLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("wifi-dhcp.lab")
  const shared = useTranslations("wifi-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, talk, home, rescued, connect, disconnect, wait, resize } = useHomeNetwork()
  const finished = !playing && talk ? talk.messages.length : 0

  useEffect(() => {
    if (finished === 4) completeMission("wifi-endereco")
    if (finished === 2) completeMission("wifi-volta")
    if (rescued) completeMission("wifi-esgotado")
  }, [finished, rescued])

  const labels = [
    { id: "router", text: shared("router"), settled: true },
    ...DEVICE_IDS.map((id) => {
      const talking = id === current?.from || id === current?.to
      const address = home.online[id] ?? (talking ? "0.0.0.0" : null)
      const device = t(`devices.${id}`)
      return {
        id,
        text: address ? t("deviceAt", { device, address }) : t("deviceOff", { device }),
        settled: address !== null,
        outcome: isSelfAssigned(home.online[id]) ? "delivered-corrupted" : undefined,
      }
    }),
  ]
  const event = describeTalk(talk, home)
  const about = {
    device: talk ? t(`devices.${talk.device}`) : "",
    address: (talk && home.online[talk.device]) ?? "",
    broadcast: BROADCAST,
    minutes: home.clock,
  }
  const title = current ? t(`messages.${current.kind}.name`) : t(`events.${event}.title`, about)
  const detail = current
    ? t(`messages.${current.kind}.detail`, { address: current.about ?? "", minutes: LEASE_TIME, router: ROUTER_ADDRESS })
    : t(`events.${event}.detail`, about)
  const shown = talk?.messages.slice(0, current ? current.position + 1 : undefined) ?? []

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("leases.panel")} className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label={t("freeAddresses")} value={t("ofTotal", { free: freeAddresses(home).length, total: home.pool })} />
            <Figure label={t("clock")} value={String(home.clock)} />
          </dl>
          <LeaseTable home={home} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={DHCP_LEGEND.map((id) => ({ color: AIR_COLORS[id], label: t(`legend.${id}`) }))}>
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

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <div role="group" aria-label={t("group")} className="flex flex-wrap gap-1.5">
          {DEVICE_IDS.map((id) => {
            const address = home.online[id]
            const retry = isSelfAssigned(address)
            const action = retry ? "retry" : address ? "off" : "on"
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
                {t(`actions.${action}`, { device: t(`devices.${id}`) })}
              </button>
            )
          })}
        </div>
        <button type="button" className="button" aria-disabled={playing} onClick={wait}>
          <Hourglass aria-hidden="true" className="size-4" />
          {t("wait", { minutes: TIME_STEP })}
        </button>
        <label className="control">
          <span>{t.rich("pool", { ...TAGS, count: home.pool })}</span>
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

      <Panel label={t("talk")}>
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
                  {t("table.message")}
                </th>
                <th scope="col" className="font-normal">
                  {t("table.source")}
                </th>
                <th scope="col" className="font-normal">
                  {t("table.target")}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map(({ kind, sourceIp, targetIp }, position) => (
                <tr key={position} className={`border-t border-ink/15 ${position === current?.position ? "text-packet" : ""}`}>
                  <th scope="row" className="text-left font-semibold">
                    {t(`messages.${kind}.name`)}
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
