"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useFormatter, useTranslations } from "next-intl"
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
  LEGENDS,
  LINE_CODES,
  MODULATED_BITS,
  NOISE_RANGE,
  RATE_SCALE,
  SAMPLED_TIME,
  SIGNAL_BITS,
  SIGNAL_MODES,
  type SignalMode,
} from "@/constants/signal"
import type { Mission } from "@/content/lessons"
import { TAGS } from "@/content/rich"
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
import { SamplingChart, SamplingControls, SamplingDetails, SamplingResult } from "./SamplingPanels"

const SignalStage = dynamic(() => import("@/scenes/lessons/SignalStage"), { ssr: false })
const WaveStage = dynamic(() => import("@/scenes/lessons/WaveStage"), { ssr: false })

export default function SignalLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("signal.lab")
  const common = useTranslations("common.lesson")
  const format = useFormatter()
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

  const legend = LEGENDS[mode].map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label={t("measures")} className="p-4">
          {mode === "sampling" && <SamplingDetails sampling={sampling} />}
          {mode === "modulation" && <RadioDetails radio={radio} />}
          {mode === "cable" && (
            <>
              <dl className="mb-3 flex gap-6">
                <Figure label={t("snrInDb")} value={Math.round(toDecibels(signalToNoise(config))).toString()} />
                <Figure label={t("bitsSent")} value={format.number(bitsSent)} />
                <Figure label={t("bitErrors")} value={format.number(bitErrors)} />
              </dl>
              <RateLimit rate={bitRate(config) / 1e6} limit={capacity(config) / 1e6} scale={RATE_SCALE} />
            </>
          )}
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) => {
          if (mode === "cable") return <SignalStage line={line} {...stage} />
          if (mode === "modulation") {
            return (
              <WaveStage
                key="modulation"
                wave={(progress) => modulate(radio.scheme, MODULATED_BITS, progress)}
                travelling={playing}
                medium={t("nodes.radio")}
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
              medium={t("nodes.samples", { rate: sampling.rate })}
              {...stage}
            />
          )
        }}
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch
          label={t("experiment")}
          options={SIGNAL_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
          value={mode}
          onChange={setMode}
        />
        {mode === "sampling" && <SamplingControls sampling={sampling} onChange={changeSampling} />}
        {mode === "modulation" && <RadioControls radio={radio} onChange={setRadio} />}
        {mode === "cable" && (
          <>
            <label className="control">
              {t("code")}
              <select value={config.code} onChange={({ target }) => configure({ code: target.value as LineCode })}>
                {LINE_CODES.map((code) => (
                  <option key={code} value={code}>
                    {t(`codes.${code}.name`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="control">
              <span>{t.rich("distance", { value: config.distance, ...TAGS })}</span>
              <input
                type="range"
                {...DISTANCE_RANGE}
                value={config.distance}
                onChange={({ target }) => configure({ distance: target.valueAsNumber })}
              />
            </label>
            <label className="control">
              <span>
                {t.rich("noise", { value: format.number(config.noise, { minimumFractionDigits: 2 }), ...TAGS })}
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
              {t(config.repeater ? "removeRepeater" : "addRepeater")}
            </button>
          </>
        )}
        {mode !== "sampling" && <PlayButton playing={playing} onToggle={togglePlaying} />}
        {mode === "cable" && !playing && (
          <button type="button" className="button" onClick={sendAgain}>
            <Send aria-hidden="true" className="size-4" />
            {common("send")}
          </button>
        )}
        <SpeedSelect inline />
      </Panel>

      <Panel label={t("oscilloscope")}>
        {mode === "sampling" && (
          <>
            <div aria-live="polite" className="mb-2 flex flex-wrap items-baseline gap-x-3">
              <SamplingResult sampling={sampling} />
            </div>
            <SamplingChart sampling={sampling} />
          </>
        )}
        {mode === "modulation" && (
          <>
            <p className="mb-2 text-sm text-ink-soft">{t(`schemes.${radio.scheme}.detail`)}</p>
            <ModulatedWave scheme={radio.scheme} />
          </>
        )}
        {mode === "cable" && (
          <>
            <p className="mb-2 text-sm text-ink-soft">
              {`${t(`codes.${config.code}.detail`)} ${t("marks")}`}
            </p>
            <Oscilloscope bits={SIGNAL_BITS} config={config} transmission={transmission} />
            <p className="sr-only">{t("result", { errors: transmission.errors.length, total: SIGNAL_BITS.length })}</p>
          </>
        )}
      </Panel>
    </LabLayout>
  )
}
