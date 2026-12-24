"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Play, RotateCcw } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  DAMAGE_GOAL,
  FRAME_COUNT,
  FRAME_KINDS,
  FRAME_MODES,
  GROUP_SIZES,
  JUMP_GOAL,
  type FrameKind,
  type GroupSize,
} from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { rateOf } from "@/engines/video/frames"
import { useDecimal } from "@/hooks/useDecimal"
import { useFrames } from "@/hooks/useFrames"
import { completeMission } from "@/lib/progress"

import { describeFrames } from "./describe-frames"
import FrameStrip from "./FrameStrip"
import GroupTable from "./GroupTable"

const FramesStage = dynamic(() => import("@/scenes/lessons/FramesStage"), { ssr: false })

const KINDS: readonly FrameKind[] = ["I", "P", "B"]

export default function FramesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("video-frames.lab")
  const shared = useTranslations("video-shared.lab")
  const common = useTranslations("common.lesson")
  const decimal = useDecimal()
  const { settings, mode, clip, decoded, selected, lost, damaged, losses, playing, clear, configure, changeMode, pick, play } =
    useFrames()
  const { group, withB } = settings
  const damaging = mode === "damage"

  useEffect(() => {
    const isOpen = (index: number) => decoded.includes(index)
    const wholeGroup = clip.some(({ index }) => index % group === 0 && clip.slice(index, index + group).every((frame) => isOpen(frame.index)))
    if (withB && wholeGroup) completeMission("video-quadros-ordem")
    if (isOpen(JUMP_GOAL.frame - 1) && decoded.length <= JUMP_GOAL.decoded) completeMission("video-quadros-pulo")
    if (losses.includes(1) && losses.some((count) => count >= DAMAGE_GOAL)) completeMission("video-quadros-estrago")
  }, [clip, group, withB, decoded, losses])

  /** The television only shows a frame that was decoded. */
  const shown = selected !== null && (damaging || decoded.includes(selected)) ? selected : null
  const labels = [
    { id: "tv", text: shown === null ? shared("tv") : t("onScreen", { frame: shown + 1 }), settled: true },
    { id: "first", text: t("row", { first: 1, last: FRAME_COUNT / 2 }), settled: true },
    { id: "second", text: t("row", { first: FRAME_COUNT / 2 + 1, last: FRAME_COUNT }), settled: true },
  ]
  const legend = [
    ...KINDS.map((kind) => ({ color: FRAME_KINDS[kind].color, label: t(`kinds.${kind}`) })),
    { color: "danger" as const, label: t("spoiled") },
  ]
  const { status, values } = describeFrames({ mode, clip, decoded, selected, lost, damaged, playing })

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <GroupTable group={group} withB={withB} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => (
          <FramesStage
            labels={labels}
            clip={clip}
            decoded={damaging ? null : decoded}
            damaged={damaged}
            selected={selected}
            shown={shown}
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch
          label={t("experiment")}
          options={FRAME_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
          value={mode}
          onChange={changeMode}
        />
        <label className="control">
          <span>{t("groupSize")}</span>
          <select value={group} onChange={({ target }) => configure({ group: Number(target.value) as GroupSize })}>
            {GROUP_SIZES.map((size) => (
              <option key={size} value={size}>
                {t("count", { size })}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>{t("framesB")}</span>
          <select value={withB ? "yes" : "no"} onChange={({ target }) => configure({ withB: target.value === "yes" })}>
            <option value="yes">{t("with")}</option>
            <option value="no">{t("without")}</option>
          </select>
        </label>
        {damaging && (
          <button type="button" className="button button-primary" aria-disabled={playing} onClick={play}>
            <Play aria-hidden="true" className="size-4" />
            {t("play")}
          </button>
        )}
        <button type="button" className="button" onClick={clear}>
          <RotateCcw aria-hidden="true" className="size-4" />
          {shared("startOver")}
        </button>
        <SpeedSelect />
      </Panel>

      <Panel label={t("frames")}>
        <div className="mb-2 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{t(`status.${status}.title`, values)}</h2>
            <p className="text-sm text-ink-soft">{t(`status.${status}.detail`, values)}</p>
          </div>
          <dl className="flex gap-6">
            {damaging ? (
              <Figure label={t("badPictures")} value={String(damaged.size)} />
            ) : (
              <Figure label={t("openFrames")} value={String(decoded.length)} />
            )}
            <Figure label="Mb/s" value={decimal(rateOf(clip))} />
          </dl>
        </div>
        <FrameStrip mode={mode} clip={clip} decoded={decoded} damaged={damaged} selected={selected} onPick={pick} />
      </Panel>
    </LabLayout>
  )
}
