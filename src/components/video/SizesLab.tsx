"use client"

import { useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { Eye } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import { FILMS, PADDINGS, SIZE_LEGEND, type FilmId, type PaddingBlock } from "@/constants/video"
import type { Mission } from "@/content/lessons"
import { firstMismatch, paddedFilm, paddingCost } from "@/engines/video/sizes"
import { useSizes } from "@/hooks/useSizes"
import { completeMission } from "@/lib/progress"

import { filmName } from "./describe-copies"
import { describeSizes } from "./describe-sizes"
import SizesChart from "./SizesChart"

const SizesStage = dynamic(() => import("@/scenes/lessons/SizesStage"), { ssr: false })

const LABELS = [
  { id: "server", text: "Servidor", settled: true },
  { id: "observer", text: "Você observa", settled: true },
  { id: "tv", text: "TV de alguém", settled: true },
]
const CATALOG = FILMS.map(({ id, name }) => ({ id, label: name }))

export default function SizesLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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

  const { title, detail } = describeSizes({
    phase,
    block,
    seen: seen.length,
    suspects: suspects.length,
    candidate,
    mismatch,
    guess,
    answer,
  })

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medições" className="p-4">
          <SizesChart seen={seen} film={film} filmName={filmName(candidate)} mismatch={mismatch} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={SIZE_LEGEND}>
        {(stage) => (
          <SizesStage labels={LABELS} sizes={sizes} film={film} seen={seen.length} clock={clock} running={watching} {...stage} />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          <span>Enchimento</span>
          <select
            disabled={watching}
            value={block}
            onChange={({ target }) => setPadding(Number(target.value) as PaddingBlock)}
          >
            {PADDINGS.map((option) => (
              <option key={option.block} value={option.block}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={watching} onClick={() => !watching && start()}>
          <Eye aria-hidden="true" className="size-4" />
          Observar
        </button>
        <ModeSwitch label="Comparar com" options={CATALOG} value={candidate} onChange={setCandidate} />
        <SpeedSelect />
      </Panel>

      <Panel label="Observação">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div aria-live="polite" className="min-h-17 min-w-60 flex-1">
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            <p className="text-sm text-ink-soft">{detail}</p>
          </div>
          <button type="button" className="button" aria-disabled={!canGuess} onClick={() => accuse(candidate)}>
            É este
          </button>
          <dl className="flex gap-6">
            <Figure label="Partes vistas" value={String(seen.length)} />
            <Figure label="Bytes a mais" value={`${Math.round(paddingCost(block))}%`} />
          </dl>
        </div>
      </Panel>
    </LabLayout>
  )
}
