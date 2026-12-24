"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Eye, EyeOff, Globe } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  NAME_COLORS,
  NAME_LEGEND,
  NAME_PLACES,
  NAME_ROUTES,
  RESOLVERS,
  SITE_NAMES,
  type NamePlace,
  type ResolverChoice,
  type SiteName,
} from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { hasLeak, hasTwoAnswers, isDivided, type NameSettings } from "@/engines/vpn/names"
import { useNames } from "@/hooks/useNames"
import { completeMission } from "@/lib/progress"

import { describeNames, whoKnows } from "./describe-names"

const RouteStage = dynamic(() => import("@/scenes/lessons/RouteStage"), { ssr: false })

const PLACES = Object.keys(NAME_PLACES) as NamePlace[]

export default function NamesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, said, state, next, open, configure } = useNames()
  const { site, resolver, route } = next.settings
  const { visits } = state

  useEffect(() => {
    if (hasTwoAnswers(visits)) completeMission("vpn-dois-enderecos")
    if (hasLeak(visits)) completeMission("vpn-vazamento")
    if (isDivided(visits)) completeMission("vpn-dividido")
  }, [visits])

  const labels = PLACES.map((id) => ({
    id,
    text: NAME_PLACES[id],
    settled: id === "you" || current?.from === id || current?.to === id,
  }))
  const { title, detail } = current
    ? { title: `${NAME_PLACES[current.from]}: ${current.text}`, detail: current.detail }
    : describeNames(state)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Transcrição" className="p-4">
          <Transcript
            lines={said.map(({ from, tone, text }) => ({ speaker: NAME_PLACES[from], text, color: NAME_COLORS[tone] }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={NAME_LEGEND}>
        {(stage) => (
          <RouteStage
            layout="names"
            labels={labels}
            tunnel
            current={
              current && {
                from: current.from,
                to: current.to,
                color: NAME_COLORS[current.tone],
                sealed: current.tone === "sealed",
                caption: current.caption,
              }
            }
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        {/* A visit keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <label className="control">
            <span>Site</span>
            <select value={site} onChange={({ target }) => configure({ site: target.value as SiteName })}>
              {SITE_NAMES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Quem traduz</span>
            <select value={resolver} onChange={({ target }) => configure({ resolver: target.value as ResolverChoice })}>
              {RESOLVERS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>Pela VPN</span>
            <select value={route} onChange={({ target }) => configure({ route: target.value as NameSettings["route"] })}>
              {NAME_ROUTES.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={open}>
          <Globe aria-hidden="true" className="size-4" />
          Abrir
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label="Nomes" className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-20">
          <h2 className="font-display text-xl font-semibold break-words">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <table className="w-full self-start text-sm">
          <caption className="text-left text-xs text-ink-soft">Quem ficou sabendo, na última visita</caption>
          <tbody>
            {whoKnows(state.latest).map(({ id, who, knows, text }) => {
              const Icon = knows ? Eye : EyeOff
              return (
                <tr key={id} className="border-t border-ink/15">
                  <th scope="row" className="py-0.5 pr-3 text-left font-semibold">
                    {who}
                  </th>
                  <td className={knows ? "" : "text-ink-soft"}>
                    <span className="flex items-center justify-end gap-2">
                      {text}
                      {state.latest && <Icon aria-hidden="true" className="size-4 shrink-0" />}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Panel>
    </LabLayout>
  )
}
