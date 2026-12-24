"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { KeyRound, ShieldAlert, Undo2, Wifi } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  PRIVACY_MODES,
  RECORDING_LEGEND,
  TRAFFIC,
  TWIN_LEGEND,
  TWIN_SITES,
  WIRETAP_COLORS,
  type PrivacyMode,
  type TwinSiteId,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { useRecording } from "@/hooks/useRecording"
import { useTwin } from "@/hooks/useTwin"
import { completeMission } from "@/lib/progress"

import { describeRecording, describeTwin } from "./describe-privacy"
import { Check, ProtectionSelect, RecordingTable, TwinTable } from "./PrivacyPanels"

const WiretapStage = dynamic(() => import("@/scenes/lessons/WiretapStage"), { ssr: false })

const { host: BANK } = TWIN_SITES[1]

export default function PrivacyLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("wifi-privacy.lab")
  const shared = useTranslations("wifi-shared.lab")
  const common = useTranslations("common.lesson")
  const [mode, setMode] = useState<PrivacyMode>("recording")
  const twinMode = mode === "twin"
  const tape = useRecording(!twinMode)
  const twin = useTwin(twinMode)
  const { playback, playing, current } = twinMode ? twin : tape

  const { protection, heard } = tape.settings
  const { read, leaked } = tape
  const opened = read?.some((text) => text !== null) ?? false
  const oldOpened = protection === "wpa2" && leaked && opened
  const keptSecret = protection === "wpa3" && heard && leaked && !opened
  const wentBack = twin.visit?.choice === "back"

  useEffect(() => {
    if (oldOpened) completeMission("wifi-gravacao")
    if (keptSecret) completeMission("wifi-sigilo")
    if (wentBack) completeMission("wifi-gemea")
  }, [oldOpened, keptSecret, wentBack])

  let title: string
  let detail: string
  if (current) {
    title = t(`messages.${current.message}`)
    detail = t(`underway.${mode}`)
  } else {
    const event = twinMode
      ? twin.visit
        ? describeTwin(twin.settings, twin.visit.outcome, twin.visit.choice)
        : "twins"
      : read
        ? describeRecording({ protection, leaked, opened })
        : "outside"
    title = t(`events.${event}.title`)
    detail = t(`events.${event}.detail`, { bank: BANK })
  }

  const site = TWIN_SITES.find(({ id }) => id === twin.settings.site) ?? TWIN_SITES[0]
  const names = twinMode
    ? { laptop: shared("you"), router: t("stage.real"), twin: t("stage.twin"), site: site.host }
    : { laptop: shared("you"), router: shared("router"), eve: t("stage.eve") }
  const labels = Object.entries(names).map(([id, text]) => ({
    id,
    text,
    settled: !current || id === current.from || id === current.to || id === "eve",
  }))
  const legend = (twinMode ? TWIN_LEGEND : RECORDING_LEGEND).map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("panels.eve")} className="p-4">
          {twinMode ? <TwinTable site={twin.settings.site} visit={twin.visit} /> : <RecordingTable read={read} />}
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => (
          <WiretapStage
            layout={twinMode ? "twin" : "join"}
            labels={labels}
            playback={playback}
            current={current && { from: current.from, to: current.to, color: WIRETAP_COLORS[current.tone] }}
            recorded={
              twinMode
                ? []
                : TRAFFIC.slice(0, tape.recorded).map((_, i) => (read?.[i] ? WIRETAP_COLORS.stolen : "scene-cable"))
            }
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <ModeSwitch
            label={t("experiment")}
            options={PRIVACY_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
            value={mode}
            onChange={setMode}
          />
          {twinMode ? (
            <>
              <ProtectionSelect
                value={twin.settings.protection}
                onChange={(id) => twin.configure({ protection: id })}
              />
              <label className="control">
                {t("site")}
                <select
                  value={twin.settings.site}
                  onChange={({ target }) => twin.configure({ site: target.value as TwinSiteId })}
                >
                  {TWIN_SITES.map(({ id, host }) => (
                    <option key={id} value={id}>
                      {t(`sites.${id}`, { host })}
                    </option>
                  ))}
                </select>
              </label>
              <Check
                label={t("knows")}
                checked={twin.settings.knows}
                onChange={(knows) => twin.configure({ knows })}
              />
              <Check
                label={t("impersonates")}
                checked={twin.settings.impersonates}
                onChange={(impersonates) => twin.configure({ impersonates })}
              />
            </>
          ) : (
            <>
              <ProtectionSelect value={protection} onChange={(id) => tape.configure({ protection: id })} />
              <Check
                label={t("heard")}
                checked={heard}
                onChange={(on) => tape.configure({ heard: on })}
              />
            </>
          )}
        </fieldset>
        <div className="flex flex-wrap gap-1.5">
          {twinMode ? (
            <>
              <button type="button" className="button button-primary" aria-disabled={playing} onClick={twin.connect}>
                <Wifi aria-hidden="true" className="size-4" />
                {t("connect")}
              </button>
              {twin.visit?.outcome === "warned" && twin.visit.choice === null && (
                <>
                  <button type="button" className="button" onClick={() => twin.answer("back")}>
                    <Undo2 aria-hidden="true" className="size-4" />
                    {t("back")}
                  </button>
                  <button type="button" className="button" onClick={() => twin.answer("onward")}>
                    <ShieldAlert aria-hidden="true" className="size-4" />
                    {t("onward")}
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                className="button button-primary"
                aria-disabled={playing}
                onClick={() => tape.use(TRAFFIC.map((id) => t(`traffic.${id}`)))}
              >
                <Wifi aria-hidden="true" className="size-4" />
                {t("use")}
              </button>
              <button
                type="button"
                className="button"
                aria-disabled={read === null || leaked || protection === "open"}
                onClick={tape.leak}
              >
                <KeyRound aria-hidden="true" className="size-4" />
                {t("tell")}
              </button>
            </>
          )}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label={t("panels.result")}>
        <div aria-live="polite" className="min-h-16">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
      </Panel>
    </LabLayout>
  )
}
