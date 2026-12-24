"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Ear, Mic, Phone, SkipForward } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  CALLEE_NETWORKS,
  CIPHERS,
  CODINGS,
  OFFERS,
  PATH_LEGEND,
  PATH_PLACES,
  SECURITY_MODES,
  SENTENCES,
  TAP_LEGEND,
  type CalleeNetwork,
  type Offer,
  type PathPlace,
  type SecurityMode,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { useVoicePath } from "@/hooks/useVoicePath"
import { useWiretap } from "@/hooks/useWiretap"
import { completeMission } from "@/lib/progress"

import { describePath } from "./describe-path"
import { describeTap } from "./describe-tap"
import DoorTable from "./DoorTable"
import TapPanel from "./TapPanel"

const NatStage = dynamic(() => import("@/scenes/lessons/NatStage"), { ssr: false })
const VoiceTapStage = dynamic(() => import("@/scenes/lessons/VoiceTapStage"), { ssr: false })

const PLACES = Object.keys(PATH_PLACES) as PathPlace[]
const HELPER_NAMES: Record<Offer, string> = { own: "Servidor SIP", stun: "Servidor STUN", relay: "Repasse (TURN)" }

export default function VoiceSecurityLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const [mode, setMode] = useState<SecurityMode>("path")
  const path = useVoicePath()
  const tap = useWiretap()
  const spying = mode === "spy"

  const { reached, offer, stunFailed } = path.state
  const bothHeard = reached.ana && reached.beto
  const readRhythm = tap.right && tap.settings.cipher === "sealed" && tap.settings.coding === "variable"
  useEffect(() => {
    if (bothHeard && offer !== "relay") completeMission("voz-seguranca-caminho")
    if (bothHeard && offer === "relay" && stunFailed) completeMission("voz-seguranca-repasse")
    if (readRhythm) completeMission("voz-seguranca-ritmo")
  }, [bothHeard, offer, stunFailed, readRhythm])

  const { title, detail } = spying ? describeEar(tap) : describeWay(path)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        spying ? (
          <Panel label="Escuta" className="p-4">
            <TapPanel packets={tap.packets} cipher={tap.settings.cipher} now={tap.phase === "ready" ? -1 : tap.now} />
          </Panel>
        ) : (
          <Panel label="Portas" className="p-4">
            <DoorTable state={path.state} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={spying ? TAP_LEGEND : PATH_LEGEND}>
        {(stage) =>
          spying ? (
            <VoiceTapStage
              labels={[
                ...PLACES.filter((id) => id !== "server").map((id) => ({ id, text: PATH_PLACES[id], settled: true })),
                { id: "eve", text: "Eva", settled: true },
              ]}
              packets={tap.packets}
              sealed={tap.settings.cipher === "sealed"}
              clock={tap.clock}
              playing={tap.playing}
              {...stage}
            />
          ) : (
            <NatStage
              labels={PLACES.map((id) => ({
                id,
                text: id === "server" ? HELPER_NAMES[path.next.offer] : PATH_PLACES[id],
                settled: true,
              }))}
              state={path.state}
              current={path.current}
              playback={path.playback}
              {...stage}
            />
          )
        }
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label="Experimento" options={SECURITY_MODES} value={mode} onChange={setMode} />
        {spying ? <TapControls tap={tap} /> : <PathControls path={path} />}
        <SpeedSelect />
      </Panel>

      <Panel label={spying ? "Ligação" : "Caminho"}>
        <div aria-live="polite" className="min-h-14">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        {spying ? <Guesses tap={tap} /> : <Ways reached={reached} />}
      </Panel>
    </LabLayout>
  )
}

type Path = ReturnType<typeof useVoicePath>
type Tap = ReturnType<typeof useWiretap>

const describeWay = ({ current, state }: Path) =>
  current ? { title: `${PATH_PLACES[current.from]}: ${current.text}`, detail: current.detail } : describePath(state)

function describeEar({ playing, finished, settings, sentence, guessed }: Tap) {
  if (finished) return describeTap(settings, sentence, guessed)
  if (playing) return { title: "O Beto está falando", detail: "Eva copia cada pacote que passa. A voz chega a você do mesmo jeito." }
  return { title: "Eva está no caminho", detail: "O Beto vai dizer uma de três frases. Escute a ligação como Eva a escuta." }
}

function PathControls({ path: { playing, state, next, arrange, call, speak } }: { path: Path }) {
  const canCall = !playing && !state.told
  const canTalk = !playing && state.told !== null
  return (
    <>
      <fieldset disabled={playing} className="contents">
        <label className="control">
          <span>Rede do Beto</span>
          <select value={next.network} onChange={({ target }) => arrange({ network: target.value as CalleeNetwork })}>
            {CALLEE_NETWORKS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>Endereço no convite</span>
          <select value={next.offer} onChange={({ target }) => arrange({ offer: target.value as Offer })}>
            {OFFERS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      <div role="group" aria-label="Chamada" className="flex flex-wrap gap-1.5">
        <button
          type="button"
          className={`button ${state.told ? "" : "button-primary"}`}
          aria-disabled={!canCall}
          onClick={() => canCall && call()}
        >
          <Phone aria-hidden="true" className="size-4" />
          Ligar
        </button>
        {(["ana", "beto"] as const).map((who) => (
          <button
            key={who}
            type="button"
            className={`button ${state.told ? "button-primary" : ""}`}
            aria-disabled={!canTalk}
            onClick={() => canTalk && speak(who)}
          >
            <Mic aria-hidden="true" className="size-4" />
            {who === "ana" ? "Você fala" : "Beto fala"}
          </button>
        ))}
      </div>
    </>
  )
}

function TapControls({ tap: { playing, finished, settings, configure, listen, finish } }: { tap: Tap }) {
  return (
    <>
      <fieldset disabled={playing} className="contents">
        <ModeSwitch label="Proteção" options={CIPHERS} value={settings.cipher} onChange={(cipher) => configure({ cipher })} />
        <ModeSwitch label="Formato do som" options={CODINGS} value={settings.coding} onChange={(coding) => configure({ coding })} />
      </fieldset>
      <button type="button" className="button button-primary" aria-disabled={playing} onClick={listen}>
        <Ear aria-hidden="true" className="size-4" />
        {finished ? "Escutar outra" : "Escutar"}
      </button>
      <button type="button" className="button" aria-disabled={!playing} onClick={finish}>
        <SkipForward aria-hidden="true" className="size-4" />
        Ir ao fim
      </button>
    </>
  )
}

/** Whether each voice reached the other side. */
function Ways({ reached }: { reached: Path["state"]["reached"] }) {
  return (
    <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-sm">
      {(["ana", "beto"] as const).map((who) => (
        <div key={who} className="flex gap-2">
          <dt className="text-ink-soft">{who === "ana" ? "Você para o Beto:" : "Beto para você:"}</dt>
          <dd className={`font-semibold ${reached[who] ? "text-done" : "text-ink-muted"}`}>
            {reached[who] ? "chega" : "não chega"}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The three sentences, for the reader to choose the one that was said. */
function Guesses({ tap: { finished, settings, guessed, sentence, guess } }: { tap: Tap }) {
  const open = finished && settings.cipher === "sealed" && guessed === null
  return (
    <div role="group" aria-label="Qual foi a frase?" className="mt-2 flex flex-wrap gap-1.5">
      {SENTENCES.map(({ text }, i) => (
        <button
          key={text}
          type="button"
          className={`button ${guessed !== null && i === sentence ? "button-primary" : ""}`}
          aria-disabled={!open}
          onClick={() => open && guess(i)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
