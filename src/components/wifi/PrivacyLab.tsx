"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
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

const RECORDING_LABELS = [
  { id: "laptop", text: "Você" },
  { id: "router", text: "Roteador" },
  { id: "eve", text: "Eva, gravando" },
]
const TWIN_LABELS = [
  { id: "laptop", text: "Você" },
  { id: "router", text: "Casa, a verdadeira" },
  { id: "twin", text: "Casa, a de Eva" },
]

export default function PrivacyLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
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

  const { title, detail } = current
    ? {
        title: current.text,
        detail: twinMode
          ? "As duas redes têm o mesmo nome. O notebook escolheu a de sinal mais forte, que é a de Eva."
          : "O rádio não escolhe quem ouve. Eva grava, mesmo que ainda não entenda.",
      }
    : twinMode
      ? twin.visit
        ? describeTwin(twin.settings, twin.visit.outcome, twin.visit.choice)
        : { title: "Duas redes chamadas Casa", detail: "Uma é de Eva, com sinal mais forte. Escolha o que ela sabe e faz, e conecte." }
      : read
        ? describeRecording({ protection, leaked, opened })
        : { title: "Eva está do lado de fora", detail: "Use a rede como sempre. Ela grava o que passa pelo ar para tentar ler depois." }

  const site = TWIN_SITES.find(({ id }) => id === twin.settings.site) ?? TWIN_SITES[0]
  const labels = (twinMode ? [...TWIN_LABELS, { id: "site", text: site.host }] : RECORDING_LABELS).map((label) => ({ ...label, settled: !current || label.id === current.from || label.id === current.to || label.id === "eve" }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Eva" className="p-4">
          {twinMode ? <TwinTable site={twin.settings.site} visit={twin.visit} /> : <RecordingTable read={read} />}
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={twinMode ? TWIN_LEGEND : RECORDING_LEGEND}>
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

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <ModeSwitch label="Experimento" options={PRIVACY_MODES} value={mode} onChange={setMode} />
          {twinMode ? (
            <>
              <ProtectionSelect
                value={twin.settings.protection}
                onChange={(id) => twin.configure({ protection: id })}
              />
              <label className="control">
                Site
                <select
                  value={twin.settings.site}
                  onChange={({ target }) => twin.configure({ site: target.value as TwinSiteId })}
                >
                  {TWIN_SITES.map(({ id, label }) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <Check
                label="Eva sabe a senha da rede"
                checked={twin.settings.knows}
                onChange={(knows) => twin.configure({ knows })}
              />
              <Check
                label="Eva finge ser o site"
                checked={twin.settings.impersonates}
                onChange={(impersonates) => twin.configure({ impersonates })}
              />
            </>
          ) : (
            <>
              <ProtectionSelect value={protection} onChange={(id) => tape.configure({ protection: id })} />
              <Check
                label="Eva gravou a sua entrada"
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
                Conectar e abrir o site
              </button>
              {twin.visit?.outcome === "warned" && twin.visit.choice === null && (
                <>
                  <button type="button" className="button" onClick={() => twin.answer("back")}>
                    <Undo2 aria-hidden="true" className="size-4" />
                    Voltar
                  </button>
                  <button type="button" className="button" onClick={() => twin.answer("onward")}>
                    <ShieldAlert aria-hidden="true" className="size-4" />
                    Continuar assim mesmo
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <button type="button" className="button button-primary" aria-disabled={playing} onClick={tape.use}>
                <Wifi aria-hidden="true" className="size-4" />
                Usar a rede
              </button>
              <button
                type="button"
                className="button"
                aria-disabled={read === null || leaked || protection === "open"}
                onClick={tape.leak}
              >
                <KeyRound aria-hidden="true" className="size-4" />
                Contar a senha a Eva
              </button>
            </>
          )}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Resultado">
        <div aria-live="polite" className="min-h-16">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
      </Panel>
    </LabLayout>
  )
}
