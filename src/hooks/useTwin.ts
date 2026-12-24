import { useState } from "react"

import { AIR_TIME_ON_SCREEN, SHARED_PASSWORD } from "@/constants/wifi"
import { createRandom } from "@/engines/random"
import { visitTwin, type TwinOutcome, type TwinSettings } from "@/engines/wifi/wiretap"

import { usePlayback } from "./usePlayback"
import type { WiretapStep } from "./useRecording"

/** What the person did about the warning of the browser. */
export type Choice = "back" | "onward" | null

const SEED = 12

const step = (from: WiretapStep["from"], to: WiretapStep["to"], tone: WiretapStep["tone"], text: string): WiretapStep => ({
  from,
  to,
  tone,
  text,
  duration: 1,
})
const SECRET = step("laptop", "twin", "stolen", "Senha do site")

/** The messages of a visit that ends in some way. */
function stepsOf(outcome: TwinOutcome, impersonates: boolean): readonly WiretapStep[] {
  const joining = [step("laptop", "twin", "key", "Pedido de entrada"), step("twin", "laptop", "key", "Resposta da rede")]
  if (outcome === "refused") return joining
  if (outcome === "warned") {
    return [...joining, step("laptop", "twin", "data", "Pedido ao banco"), step("twin", "laptop", "data", "Certificado")]
  }
  const asking = outcome === "read" ? SECRET : step("laptop", "twin", "data", "Pedido cifrado")
  const relay = [step("twin", "site", asking.tone, asking.text), step("site", "twin", "data", "Página")]
  return [...joining, asking, ...(impersonates ? [] : relay), step("twin", "laptop", "data", "Página")]
}

/** Visits a site through a false network that has the name of the real one. */
export function useTwin(active: boolean) {
  const [random] = useState(() => createRandom(SEED))
  const [settings, setSettings] = useState<TwinSettings>({ protection: "wpa2", knows: true, site: "http", impersonates: false })
  const [visit, setVisit] = useState<{ outcome: TwinOutcome, choice: Choice } | null>(null)
  const { playback, playing, current, start } = usePlayback<WiretapStep>(active, AIR_TIME_ON_SCREEN)

  return {
    playback,
    playing,
    current,
    settings,
    visit: playing ? null : visit,
    configure: (change: Partial<TwinSettings>) => {
      if (playing) return
      setSettings({ ...settings, ...change })
      setVisit(null)
    },
    connect: () => {
      if (playing) return
      const outcome = visitTwin(settings, SHARED_PASSWORD, random)
      setVisit({ outcome, choice: null })
      start(stepsOf(outcome, settings.impersonates))
    },
    answer: (choice: Exclude<Choice, null>) => {
      if (playing || visit?.outcome !== "warned" || visit.choice) return
      setVisit({ ...visit, choice })
      if (choice === "onward") start([SECRET])
    },
  }
}
