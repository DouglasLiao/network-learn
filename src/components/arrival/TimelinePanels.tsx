"use client"

import { Play, RotateCcw } from "lucide-react"
import { useRef } from "react"

import Figure from "@/components/lesson/Figure"
import { FIRST_VISIT, ROUND_TRIP_RANGE, SHUFFLED_STEPS, STEP_IDS, STEPS } from "@/constants/page-load"
import { loadPage, type Conditions } from "@/engines/arrival/page-load"
import type { PageLoad } from "@/hooks/usePageLoad"
import { completeMission } from "@/lib/progress"

const FIRST_TOTAL = loadPage(FIRST_VISIT).total

const SHORTCUTS: readonly { id: keyof Omit<Conditions, "roundTrip">, label: string }[] = [
  { id: "joined", label: "Já estava na rede" },
  { id: "resolved", label: "IP na memória" },
  { id: "connected", label: "Conexão aberta" },
]

export function TimelineControls({ load }: { load: PageLoad }) {
  const { complete, replay, restart } = load

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        className="button button-primary"
        aria-disabled={!complete}
        onClick={() => complete && replay()}
      >
        <Play aria-hidden="true" className="size-4" />
        Reproduzir
      </button>
      <button type="button" className="button" onClick={restart}>
        <RotateCcw aria-hidden="true" className="size-4" />
        Reiniciar
      </button>
    </div>
  )
}

/** What can be different in the next visit. */
function ConditionControls({ load: { conditions, change } }: { load: PageLoad }) {
  const update = (next: Partial<Conditions>) => {
    if (change(next) <= FIRST_TOTAL / 2) completeMission("destino-metade")
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <label className="control">
        <span>
          Ida e volta ao servidor: <strong>{conditions.roundTrip} ms</strong>
        </span>
        <input
          type="range"
          {...ROUND_TRIP_RANGE}
          value={conditions.roundTrip}
          onChange={({ target }) => update({ roundTrip: target.valueAsNumber })}
        />
      </label>
      {SHORTCUTS.map(({ id, label }) => (
        <label key={id} className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-packet"
            checked={conditions[id]}
            onChange={({ target }) => update({ [id]: target.checked })}
          />
          {label}
        </label>
      ))}
    </div>
  )
}

/** The pieces that are not in their place yet, or what is happening once they all are. */
export function TimelineSteps({ load }: { load: PageLoad }) {
  const { placed, mistake, complete, current, place, total } = load
  const statusRef = useRef<HTMLDivElement>(null)
  const done = STEP_IDS.slice(0, placed)
  const last = done.at(-1)
  const title = current
    ? `${STEPS[current.step].name}: ${current.title}`
    : mistake
      ? `${STEPS[mistake].name} ainda não`
      : complete
        ? "Do clique à página"
        : "Monte a linha do tempo"
  const detail = current
    ? `Dentro do quadro: ${STEPS[current.step].stack}.`
    : mistake
      ? STEPS[mistake].needs
      : complete
        ? `${total} ms. Mude a distância e o que já estava pronto, e veja o que some.`
        : last
          ? `${STEPS[last].name} no lugar. O que vem depois?`
          : "O computador acabou de ser ligado, e alguém clicou num link. O que precisa acontecer primeiro?"

  return (
    <>
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="mb-3 min-h-12">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <p className="text-sm text-ink-soft">{detail}</p>
      </div>
      {complete ? (
        <ConditionControls load={load} />
      ) : (
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {SHUFFLED_STEPS.map((id) => {
            const position = done.indexOf(id)
            const inPlace = position >= 0
            return (
              <li key={id}>
                <button
                  type="button"
                  className="button w-full justify-start aria-disabled:opacity-60"
                  aria-disabled={inPlace}
                  onClick={() => {
                    if (inPlace || !place(id) || placed + 1 < STEP_IDS.length) return
                    completeMission("destino-ordem")
                    // The pieces go away with the last one, and the keyboard needs somewhere to be.
                    statusRef.current?.focus()
                  }}
                >
                  <span className="text-left">
                    {inPlace ? `${position + 1}. ${STEPS[id].name}` : STEPS[id].name}
                    <span className="block text-xs font-normal">{STEPS[id].does}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

/** One bar per step, on the same scale of time as the first visit, so that what was saved shows. */
export function TimelineChart({ load }: { load: PageLoad }) {
  const { steps, total, placed, current } = load
  const scale = Math.max(FIRST_TOTAL, total)
  const shown = steps.slice(0, placed)
  const slowest = shown.reduce((most, { duration }) => Math.max(most, duration), 0)
  const elapsed = shown.reduce((sum, { duration }) => sum + duration, 0)

  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label="Total, em ms" value={String(elapsed)} />
        <Figure label="Primeira visita" value={String(FIRST_TOTAL)} />
        <Figure label="Etapas" value={`${shown.filter(({ skipped }) => !skipped).length} de ${STEP_IDS.length}`} />
      </dl>
      <h2 className="mb-2 font-display text-lg font-semibold">Onde o tempo foi gasto</h2>
      <ol className="space-y-1 text-sm">
        {STEP_IDS.map((id, i) => {
          const step = shown[i]
          return (
            <li key={id} className="grid h-6 grid-cols-[3.25rem_minmax(0,1fr)_4.25rem] items-center gap-2">
              <span className={current?.step === id ? "font-semibold text-packet" : ""}>{step ? STEPS[id].name : "?"}</span>
              <span aria-hidden="true" className="relative h-3 bg-night">
                {step && !step.skipped && (
                  <span
                    className={`absolute inset-y-0 min-w-0.5 rounded-r-sm ${current?.step === id ? "bg-packet" : "bg-chart-teal"}`}
                    style={{ left: `${(step.start / scale) * 100}%`, width: `${(step.duration / scale) * 100}%` }}
                  />
                )}
              </span>
              <span className={`text-right tabular-nums ${step?.duration === slowest ? "font-semibold" : "text-ink-soft"}`}>
                {!step ? "" : step.skipped ? "pulada" : `${step.duration} ms`}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 text-xs text-ink-soft">
        {placed === 0 ? "Cada etapa no lugar aparece aqui." : "A etapa mais lenta está em destaque. Cada ida e volta conta."}
      </p>
    </>
  )
}
