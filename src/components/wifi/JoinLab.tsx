"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Ear, Wifi } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  AIR_COLORS,
  COMMON_PASSWORDS,
  JOIN_LEGEND,
  JOIN_STEPS,
  PASSWORD_IDS,
  PASSWORD_LENGTH,
  type PasswordId,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { useJoin } from "@/hooks/useJoin"
import { completeMission } from "@/lib/progress"

import { JoinProgress, KeyTable } from "./JoinPanels"

const AirStage = dynamic(() => import("@/scenes/lessons/AirStage"), { ssr: false })

export default function JoinLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("wifi-join.lab")
  const shared = useTranslations("wifi-shared.lab")
  const common = useTranslations("common.lesson")
  const { playback, playing, current, attempt, guess, tested, shown, connect, guessPassword, forget } = useJoin()
  const [network, setNetwork] = useState<PasswordId>("weak")
  const actual = t(`passwords.${network}`)
  const [typed, setTyped] = useState(actual)
  const valid = typed.length >= PASSWORD_LENGTH.min
  const joined = !playing && attempt?.joined === true
  const refused = !playing && attempt?.joined === false

  useEffect(() => {
    if (joined) completeMission("wifi-entrar")
    if (refused) completeMission("wifi-recusa")
    if (tested.cracked && tested.resisted) completeMission("wifi-lista")
  }, [joined, refused, tested])

  const step = current && JOIN_STEPS[current.position]
  let title = t("events.outside.title")
  let detail = t("events.outside.detail")
  if (step) {
    const number = JOIN_STEPS.indexOf(step) + 1
    title = t("position", { number, total: JOIN_STEPS.length, name: t(`steps.${step.id}.name`) })
    detail = t(`steps.${step.id}.detail`)
  } else if (guess) {
    const event = guess.found ? "cracked" : "resisted"
    title = t(`events.${event}.title`, { password: guess.found ?? "" })
    detail = t(`events.${event}.detail`, { count: COMMON_PASSWORDS.length })
  } else if (joined || refused) {
    const event = joined ? "joined" : "refused"
    title = t(`events.${event}.title`)
    detail = t(`events.${event}.detail`)
  }

  const labels = [
    { id: "laptop", text: shared("you") },
    { id: "router", text: shared("router") },
    { id: "eve", text: t("eve") },
  ].map(({ id, text }) => ({
    id,
    text,
    settled: !current || id === current.from || id === current.to || current.to === "all",
  }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("panels.keys")} className="p-4 pb-1">
          <KeyTable attempt={attempt} shown={shown} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={JOIN_LEGEND.map((id) => ({ color: AIR_COLORS[id], label: t(`legend.${id}`) }))}>
        {(stage) => (
          <AirStage
            layout="join"
            labels={labels}
            playback={playback}
            current={
              current && { from: current.from, to: current.to, color: AIR_COLORS[step?.phase === "key" ? "key" : "open"] }
            }
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <label className="control">
            {t("networkPassword")}
            <select
              value={network}
              onChange={({ target }) => {
                const chosen = PASSWORD_IDS.find((id) => id === target.value) ?? PASSWORD_IDS[0]
                setNetwork(chosen)
                setTyped(t(`passwords.${chosen}`))
                forget()
              }}
            >
              {PASSWORD_IDS.map((id) => (
                <option key={id} value={id}>
                  {t(`strength.${id}`, { password: t(`passwords.${id}`) })}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            {t("typedPassword")}
            <input
              type="text"
              className="border-2 border-ink-muted bg-night px-2"
              value={typed}
              maxLength={PASSWORD_LENGTH.max}
              autoComplete="off"
              spellCheck={false}
              onChange={({ target }) => setTyped(target.value)}
            />
          </label>
        </fieldset>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="button button-primary"
            aria-disabled={playing || !valid}
            onClick={() => valid && connect(typed, actual, t("ssid"))}
          >
            <Wifi aria-hidden="true" className="size-4" />
            {t("connect")}
          </button>
          <button type="button" className="button" aria-disabled={!joined} onClick={guessPassword}>
            <Ear aria-hidden="true" className="size-4" />
            {t("tryList")}
          </button>
          {!valid && <p className="text-xs text-ink-soft">{t("tooShort", { min: PASSWORD_LENGTH.min })}</p>}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("panels.talk")}>
        <div aria-live="polite" className="mb-2 min-h-16">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <JoinProgress shown={shown} current={current?.position} />
      </Panel>
    </LabLayout>
  )
}
