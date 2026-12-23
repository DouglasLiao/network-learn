"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Send, Unplug, Waypoints } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import PlayButton from "@/components/lesson/PlayButton"
import type { Tab } from "@/components/lesson/Tabs"
import {
  DISTANCE_RANGE,
  INITIAL_LINE,
  LINE_CODES,
  NOISE_RANGE,
  RELIABLE_STREAK,
  SIGNAL_BITS,
  SIGNAL_LEGEND,
} from "@/constants/signal"
import type { Mission } from "@/content/lessons"
import { bitRate, capacity, signalToNoise, toDecibels } from "@/engines/signal/channel"
import type { LineCode } from "@/engines/signal/line-codes"
import { usePlaying } from "@/hooks/usePlaying"
import { useSignalLine } from "@/hooks/useSignalLine"
import { completeMission } from "@/lib/progress"

import Oscilloscope from "./Oscilloscope"
import RateLimit from "./RateLimit"

const SignalStage = dynamic(() => import("@/scenes/lessons/SignalStage"), { ssr: false })

export default function SignalLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playing, togglePlaying } = usePlaying()
  const { line, state, configure, sendAgain } = useSignalLine(playing)
  const { config, transmission, bitsSent, bitErrors, cleanStreak } = state

  useEffect(() => {
    const { code, distance, noise } = config
    if (bitErrors > 0 && bitRate(config) > capacity(config)) completeMission("fisica-limite")
    if (cleanStreak < RELIABLE_STREAK) return
    if (code === "pam4") completeMission("fisica-niveis")
    if (distance === DISTANCE_RANGE.max && noise >= INITIAL_LINE.noise) completeMission("fisica-distancia")
  }, [config, bitErrors, cleanStreak])

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Qualidade da linha" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Sinal/ruído, em dB" value={Math.round(toDecibels(signalToNoise(config))).toString()} />
            <Figure label="Bits enviados" value={bitsSent.toLocaleString("pt-BR")} />
            <Figure label="Bits errados" value={bitErrors.toLocaleString("pt-BR")} />
          </dl>
          <RateLimit config={config} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={SIGNAL_LEGEND}>
        {(stage) => <SignalStage line={line} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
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
        <PlayButton playing={playing} onToggle={togglePlaying} />
        {!playing && (
          <button type="button" className="button" onClick={sendAgain}>
            <Send aria-hidden="true" className="size-4" />
            Enviar
          </button>
        )}
      </Panel>

      <Panel label="Osciloscópio">
        <p className="mb-2 text-sm text-ink-soft">
          {LINE_CODES[config.code].detail} Os traços embaixo do sinal recebido marcam onde o destinatário mede a tensão.
        </p>
        <Oscilloscope bits={SIGNAL_BITS} config={config} transmission={transmission} />
        <p className="sr-only">{`Nesta transmissão, ${transmission.errors.length} de ${SIGNAL_BITS.length} bits chegaram errados.`}</p>
      </Panel>
    </LabLayout>
  )
}
