"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Eye, EyeOff, Globe } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import Transcript from "@/components/lesson/Transcript"
import {
  ADDRESSES,
  NAME_COLORS,
  NAME_PLACES,
  NAME_ROUTES,
  NAME_TONES,
  RESOLVER_ADDRESSES,
  RESOLVERS,
  SITE_NAMES,
  WITNESSES,
  type ResolverChoice,
  type SiteName,
} from "@/constants/vpn"
import type { Mission } from "@/content/lessons"
import { hasLeak, hasTwoAnswers, isDivided, type NameSettings, type NameStep } from "@/engines/vpn/names"
import { useNames } from "@/hooks/useNames"
import { completeMission } from "@/lib/progress"

import { describeNames } from "./describe-names"

const RouteStage = dynamic(() => import("@/scenes/lessons/RouteStage"), { ssr: false })

export default function NamesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("vpn-names.lab")
  const shared = useTranslations("vpn-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, said, state, next, open, configure } = useNames()
  const { site, resolver, route } = next.settings
  const { visits } = state

  useEffect(() => {
    if (hasTwoAnswers(visits)) completeMission("vpn-dois-enderecos")
    if (hasLeak(visits)) completeMission("vpn-vazamento")
    if (isDivided(visits)) completeMission("vpn-dividido")
  }, [visits])

  const replyOf = ({ answer }: NameStep) => answer ?? t("unknownName")
  /** What the texts of a step may mention. */
  const valuesOf = (step: NameStep) => ({
    site: step.site,
    answer: replyOf(step),
    cafeDns: RESOLVER_ADDRESSES.cafe,
    officeDns: RESOLVER_ADDRESSES.office,
    internal: ADDRESSES.internal,
  })
  /** What can be read on the packet of a step. */
  const captionOf = (step: NameStep) =>
    ({ question: `${step.site}?`, answer: replyOf(step), sealed: t("sealed"), site: step.site })[step.caption]

  const labels = NAME_PLACES.map((id) => ({
    id,
    text: t(`places.${id}`),
    settled: id === "you" || current?.from === id || current?.to === id,
  }))
  const status = describeNames(state)
  const { title, detail } = current
    ? {
        title: `${t(`places.${current.from}`)}: ${t(`steps.${current.id}.text`, valuesOf(current))}`,
        detail: t(`steps.${current.id}.detail`, valuesOf(current)),
      }
    : { title: t(`status.${status}.title`, { site: state.settings.site }), detail: t(`status.${status}.detail`) }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("transcript")} className="p-4">
          <Transcript
            lines={said.map((step) => ({
              speaker: t(`places.${step.from}`),
              text: t(`steps.${step.id}.text`, valuesOf(step)),
              color: NAME_COLORS[step.tone],
            }))}
          />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={NAME_TONES.map((tone) => ({ color: NAME_COLORS[tone], label: t(`legend.${tone}`) }))}>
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
                caption: captionOf(current),
              }
            }
            playback={playback}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        {/* A visit keeps the settings that it started with. */}
        <fieldset disabled={playing} className="contents">
          <label className="control">
            <span>{t("site")}</span>
            <select value={site} onChange={({ target }) => configure({ site: target.value as SiteName })}>
              {SITE_NAMES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{t("resolver")}</span>
            <select value={resolver} onChange={({ target }) => configure({ resolver: target.value as ResolverChoice })}>
              {RESOLVERS.map((id) => (
                <option key={id} value={id}>
                  {t(`resolvers.${id}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>{shared("throughVpn")}</span>
            <select value={route} onChange={({ target }) => configure({ route: target.value as NameSettings["route"] })}>
              {NAME_ROUTES.map((id) => (
                <option key={id} value={id}>
                  {shared(`routes.${id}`)}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <button type="button" className="button button-primary" aria-disabled={playing} onClick={open}>
          <Globe aria-hidden="true" className="size-4" />
          {t("open")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("names")} className="grid gap-x-6 gap-y-2 p-3 xl:grid-cols-2">
        <div aria-live="polite" className="min-h-20">
          <h2 className="font-display text-xl font-semibold break-words">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <table className="w-full self-start text-sm">
          <caption className="text-left text-xs text-ink-soft">{t("witnesses.caption")}</caption>
          <tbody>
            {WITNESSES.map((id) => {
              const clue = state.latest?.[id]
              const Icon = clue ? Eye : EyeOff
              return (
                <tr key={id} className="border-t border-ink/15">
                  <th scope="row" className="py-0.5 pr-3 text-left font-semibold">
                    {t(`witnesses.${id}`)}
                  </th>
                  <td className={clue ? "" : "text-ink-soft"}>
                    <span className="flex items-center justify-end gap-2">
                      {state.latest ? t(`witnesses.${clue ?? "nothing"}`) : "–"}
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
