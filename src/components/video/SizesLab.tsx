"use client"

import { useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Eye } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { FILMS, PADDINGS, type FilmId, type PaddingBlock } from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { firstMismatch, paddedFilm, paddingCost } from "@/engines/video/sizes"
import { useSizes } from "@/hooks/useSizes"
import { completeMission } from "@/lib/progress"

import { describeSizes } from "./describe-sizes"
import SizesChart from "./SizesChart"

const SizesStage = dynamic(() => import("@/scenes/lessons/SizesStage"), { ssr: false })

export default function SizesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("video-sizes.lab")
  const shared = useTranslations("video-shared.lab")
  const common = useTranslations("common.lesson")
  const { block, clock, phase, seen, sizes, guess, answer, suspects, canGuess, start, setPadding, accuse } = useSizes()
  const [candidate, setCandidate] = useState<FilmId>(FILMS[0].id)
  const watching = phase === "watching"
  const mismatch = firstMismatch(seen, candidate, block)
  const film = useMemo(() => paddedFilm(candidate, block), [candidate, block])
  const recognized = answer !== null && guess === answer && suspects.length === 1
  const hidden = phase === "ended" && suspects.length > 1

  useEffect(() => {
    if (recognized) completeMission(block === 0 ? "video-tamanhos-filme" : "video-tamanhos-enchimento")
    if (hidden) completeMission("video-tamanhos-iguais")
  }, [recognized, hidden, block])

  const labels = [
    { id: "server", text: shared("server"), settled: true },
    { id: "observer", text: t("observer"), settled: true },
    { id: "tv", text: t("tv"), settled: true },
  ]
  const legend = [
    { color: "packet" as const, label: t("legend.seen") },
    { color: "chart-violet" as const, label: t("legend.catalog") },
  ]
  const filmName = shared(`films.${candidate}`)
  const status = describeSizes({ phase, block, seen: seen.length, suspects: suspects.length, mismatch, guess, answer })
  const values = {
    candidate: filmName,
    answer: answer ? shared(`films.${answer}`) : "",
    seen: seen.length,
    suspects: suspects.length,
    part: mismatch + 1,
  }

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={shared("measurements")} className="p-4">
          <SizesChart seen={seen} film={film} filmName={filmName} mismatch={mismatch} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => (
          <SizesStage labels={labels} sizes={sizes} film={film} seen={seen.length} clock={clock} running={watching} {...stage} />
        )}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          <span>{t("padding")}</span>
          <select
            disabled={watching}
            value={block}
            onChange={({ target }) => setPadding(Number(target.value) as PaddingBlock)}
          >
            {PADDINGS.map((option) => (
              <option key={option} value={option}>
                {t(`paddings.${option}`)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={watching} onClick={() => !watching && start()}>
          <Eye aria-hidden="true" className="size-4" />
          {t("watch")}
        </button>
        <ModeSwitch
          label={t("compare")}
          options={FILMS.map(({ id }) => ({ id, label: shared(`films.${id}`) }))}
          value={candidate}
          onChange={setCandidate}
        />
        <SpeedSelect />
      </Panel>

      <Panel label={t("observation")}>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{t(`status.${status}.title`, values)}</h2>
            <p className="text-sm text-ink-soft">{t(`status.${status}.detail`, values)}</p>
          </div>
          <button type="button" className="button" aria-disabled={!canGuess} onClick={() => accuse(candidate)}>
            {t("accuse")}
          </button>
          <dl className="flex gap-6">
            <Figure label={t("partsSeen")} value={String(seen.length)} />
            <Figure label={t("extra")} value={`${Math.round(paddingCost(block))}%`} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
