"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Send, Unplug, Waypoints } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import PlayButton from "@/components/lesson/PlayButton"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  DISTANCE_RANGE,
  INITIAL_RADIO,
  INITIAL_SAMPLING,
  LINE_CODES,
  MODULATED_BITS,
  NOISE_RANGE,
  RADIO_LEGEND,
  RATE_SCALE,
  SAMPLED_TIME,
  SAMPLING_LEGEND,
  SCHEME_TEXT,
  SIGNAL_BITS,
  SIGNAL_LEGEND,
  SIGNAL_MODES,
  type SignalMode,
} from "@/constants/signal"
import type { Mission } from "@/content/lessons"
import { bitRate, capacity, signalToNoise, toDecibels } from "@/engines/signal/channel"
import type { LineCode } from "@/engines/signal/line-codes"
import { modulate } from "@/engines/signal/modulation"
import { isFaithful, rebuiltFrequency, sampleTimes, waveAt, type Sampling } from "@/engines/signal/sampling"
import { usePlaying } from "@/hooks/usePlaying"
import { useSignalLine } from "@/hooks/useSignalLine"
import { completeMission } from "@/lib/progress"

import Oscilloscope from "./Oscilloscope"
import { ModulatedWave, RadioControls, RadioDetails } from "./RadioPanels"
import RateLimit from "./RateLimit"
import { describeSampling, SamplingChart, SamplingControls, SamplingDetails } from "./SamplingPanels"

const SignalStage = dynamic(() => import("@/scenes/lessons/SignalStage"), { ssr: false })
const WaveStage = dynamic(() => import("@/scenes/lessons/WaveStage"), { ssr: false })

const LEGENDS = { cable: SIGNAL_LEGEND, sampling: SAMPLING_LEGEND, modulation: RADIO_LEGEND }

export default function SignalLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const [mode, setMode] = useState<SignalMode>("cable")
  const { playing, togglePlaying } = usePlaying()
  const { line, state, configure, sendAgain } = useSignalLine(playing && mode === "cable")
  const [sampling, setSampling] = useState(INITIAL_SAMPLING)
  /** Whether the reader already saw a signal come out wrong. */
  const [sawAlias, setSawAlias] = useState(false)
  const [radio, setRadio] = useState(INITIAL_RADIO)
  const { config, transmission, bitsSent, bitErrors, manchesterWon } = state

  useEffect(() => {
    if (bitErrors > 0 && bitRate(config) > capacity(config)) completeMission("fisica-limite")
    if (manchesterWon) completeMission("fisica-codigos")
  }, [config, bitErrors, manchesterWon])

  const changeSampling = (next: Sampling) => {
    setSampling(next)
    if (!isFaithful(next)) setSawAlias(true)
    else if (sawAlias) completeMission("fisica-nyquist")
  }

  const samplingResult = describeSampling(sampling)

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Medidas" className="p-4">
          {mode === "sampling" && <SamplingDetails sampling={sampling} />}
          {mode === "modulation" && <RadioDetails radio={radio} />}
          {mode === "cable" && (
            <>
              <dl className="mb-3 flex gap-6">
                <Figure label="Sinal/ruído, em dB" value={Math.round(toDecibels(signalToNoise(config))).toString()} />
                <Figure label="Bits enviados" value={bitsSent.toLocaleString("pt-BR")} />
                <Figure label="Bits errados" value={bitErrors.toLocaleString("pt-BR")} />
              </dl>
              <RateLimit rate={bitRate(config) / 1e6} limit={capacity(config) / 1e6} scale={RATE_SCALE} />
            </>
          )}
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={LEGENDS[mode]}>
        {(stage) => {
          if (mode === "cable") return <SignalStage line={line} {...stage} />
          if (mode === "modulation") {
            return (
              <WaveStage
                key="modulation"
                wave={(progress) => modulate(radio.scheme, MODULATED_BITS, progress)}
                travelling={playing}
                medium="Rádio"
                {...stage}
              />
            )
          }
          return (
            <WaveStage
              key="sampling"
              wave={(progress) => waveAt(sampling.signal, progress * SAMPLED_TIME)}
              rebuilt={(progress) => waveAt(rebuiltFrequency(sampling), progress * SAMPLED_TIME)}
              samples={sampleTimes(sampling, SAMPLED_TIME).map((time) => ({
                at: time / SAMPLED_TIME,
                value: waveAt(sampling.signal, time),
              }))}
              medium={`${sampling.rate} mil amostras por segundo`}
              {...stage}
            />
          )
        }}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch label="Experimento" options={SIGNAL_MODES} value={mode} onChange={setMode} />
        {mode === "sampling" && <SamplingControls sampling={sampling} onChange={changeSampling} />}
        {mode === "modulation" && <RadioControls radio={radio} onChange={setRadio} />}
        {mode === "cable" && (
          <>
            <label className="control">
              Código
              <select value={config.code} onChange={({ target }) => configure({ code: target.value as LineCode })}>
                {Object.entries(LINE_CODES).map(([code, { name }]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="control">
              <span>
                Distância: <strong>{config.distance} m</strong>
              </span>
              <input
                type="range"
                {...DISTANCE_RANGE}
                value={config.distance}
                onChange={({ target }) => configure({ distance: target.valueAsNumber })}
              />
            </label>
            <label className="control">
              <span>
                Ruído: <strong>{config.noise.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} V</strong>
              </span>
              <input
                type="range"
                {...NOISE_RANGE}
                value={Math.round(config.noise * 100)}
                onChange={({ target }) => configure({ noise: target.valueAsNumber / 100 })}
              />
            </label>
            <button
              type="button"
              className="button button-primary"
              onClick={() => configure({ repeater: !config.repeater })}
            >
              {config.repeater ? (
                <Unplug aria-hidden="true" className="size-4" />
              ) : (
                <Waypoints aria-hidden="true" className="size-4" />
              )}
              {config.repeater ? "Tirar repetidor" : "Pôr repetidor"}
            </button>
          </>
        )}
        {mode !== "sampling" && <PlayButton playing={playing} onToggle={togglePlaying} />}
        {mode === "cable" && !playing && (
          <button type="button" className="button" onClick={sendAgain}>
            <Send aria-hidden="true" className="size-4" />
            Enviar
          </button>
        )}
        <SpeedSelect inline />
      </Panel>

      <Panel label="Osciloscópio">
        {mode === "sampling" && (
          <>
            <div aria-live="polite" className="mb-2 flex flex-wrap items-baseline gap-x-3">
              <h2 className="font-display text-xl font-semibold">{samplingResult.name}</h2>
              <p className="text-sm text-ink-soft">{samplingResult.detail}</p>
            </div>
            <SamplingChart sampling={sampling} />
          </>
        )}
        {mode === "modulation" && (
          <>
            <p className="mb-2 text-sm text-ink-soft">{SCHEME_TEXT[radio.scheme].detail}</p>
            <ModulatedWave scheme={radio.scheme} />
          </>
        )}
        {mode === "cable" && (
          <>
            <p className="mb-2 text-sm text-ink-soft">
              {LINE_CODES[config.code].detail} Os traços embaixo do sinal recebido marcam onde o destinatário mede a tensão.
            </p>
            <Oscilloscope bits={SIGNAL_BITS} config={config} transmission={transmission} />
            <p className="sr-only">{`Nesta transmissão, ${transmission.errors.length} de ${SIGNAL_BITS.length} bits chegaram errados.`}</p>
          </>
        )}
      </Panel>
    </LabLayout>
  )
}
