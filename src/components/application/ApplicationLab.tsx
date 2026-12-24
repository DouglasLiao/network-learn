"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { ChevronLeft, ChevronRight, ChevronsRight, Clock, Globe, Pause, Play, RotateCcw } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { ADDRESS_TTL, PATHS, PHASES, SITES } from "@/constants/application"
import type { Mission } from "@/content/lessons"
import type { Path } from "@/engines/application/visit"
import { useBrowser } from "@/hooks/useBrowser"
import { completeMission } from "@/lib/progress"

import MemoryList from "./MemoryList"
import VisitTimes from "./VisitTimes"

const ApplicationStage = dynamic(() => import("@/scenes/lessons/ApplicationStage"), { ssr: false })

export default function ApplicationLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("application.lab")
  const common = useTranslations("common.lesson")
  const browser = useBrowser()
  const { memory, now, visits, playback, messages, index, loading, playing } = browser
  const [host, setHost] = useState(SITES[0])
  const [path, setPath] = useState<Path>("home")

  useEffect(() => {
    const last = visits.at(-1)
    if (!last) return
    if (!last.askedRoot) completeMission("aplicacao-atalho")
    if (last.renewed) completeMission("aplicacao-vencido")
    if (last.statuses.includes(304)) completeMission("aplicacao-copia")
  }, [visits])

  const current = messages[index]
  const finished = messages.length > 0 && !current
  const shown = current ?? messages.at(-1)
  const title = finished
    ? t("finished", { status: String(visits.at(-1)?.statuses.at(-1)) })
    : current
      ? t(`titles.${current.title}`, current.names)
      : t("start")
  const addresses = {
    home: t("paths.home"),
    photo: t("paths.photo"),
    old: t("paths.old"),
    gone: t("paths.gone"),
  }

  const open = () => {
    // The memory only changes at the end of a visit, so another one cannot start before that.
    if (!loading) browser.open(host, path, addresses)
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("timeAndMemory")} className="p-4">
          <VisitTimes visits={visits} />
          <MemoryList memory={memory} now={now} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={PHASES}>
        {(stage) => <ApplicationStage playback={playback} current={current} {...stage} />}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          {t("site")}
          <select value={host} onChange={({ target }) => setHost(target.value)}>
            {SITES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="control">
          {t("path")}
          <select value={path} onChange={({ target }) => setPath(target.value as Path)}>
            {PATHS.map((option) => (
              <option key={option} value={option}>
                {addresses[option]}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={loading} onClick={open}>
          <Globe aria-hidden="true" className="size-4" />
          {t("open")}
        </button>
        <button
          type="button"
          className="button"
          aria-disabled={loading}
          onClick={() => !loading && browser.wait(ADDRESS_TTL)}
        >
          <Clock aria-hidden="true" className="size-4" />
          {t("wait")}
        </button>
        <button type="button" className="button" onClick={browser.reset}>
          <RotateCcw aria-hidden="true" className="size-4" />
          {common("restart")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("message")}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 aria-live="polite" className="font-display text-xl font-semibold">
            {title}
          </h2>
          <div className="flex items-center gap-1 text-sm">
            <button
              type="button"
              className="step-button"
              aria-label={common(playing ? "pause" : "resume")}
              disabled={!current}
              onClick={() => browser.setPlaying(!playing)}
            >
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            </button>
            <button
              type="button"
              className="step-button"
              aria-label={t("previous")}
              disabled={index === 0}
              onClick={() => browser.goTo(index - 1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <span className="min-w-14 text-center tabular-nums">
              {messages.length > 0 && t("position", { index: Math.min(index + 1, messages.length), total: messages.length })}
            </span>
            <button
              type="button"
              className="step-button"
              aria-label={t("next")}
              disabled={!current}
              onClick={() => browser.goTo(index + 1)}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              className="step-button"
              aria-label={t("end")}
              disabled={!current}
              onClick={() => browser.goTo(messages.length)}
            >
              <ChevronsRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
        <pre
          tabIndex={0}
          role="region"
          aria-label={t("contentOf")}
          className="h-28 overflow-auto bg-night p-2 font-mono text-xs leading-4"
        >
          {shown?.content}
          {shown?.title === "accept" && `\n\n${t("ackLater")}`}
        </pre>
      </Panel>
    </LabLayout>
  )
}
