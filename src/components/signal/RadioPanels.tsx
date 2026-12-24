import { useFormatter, useTranslations } from "next-intl"

import Figure from "@/components/lesson/Figure"
import {
  MODULATED_BITS,
  RADIO_BANDWIDTH_RANGE,
  RADIO_RATE_SCALE,
  RADIO_SNR_RANGE,
  RECEIVED_SYMBOLS,
  SCHEME_IDS,
} from "@/constants/signal"
import { TAGS } from "@/content/rich"
import {
  modulate,
  radioCapacity,
  radioRate,
  receive,
  SCHEMES,
  type Radio,
  type SchemeId,
} from "@/engines/signal/modulation"

import Constellation from "./Constellation"
import { BitRow } from "./Oscilloscope"
import RateLimit from "./RateLimit"
import WaveChart from "./WaveChart"

export function RadioDetails({ radio }: { radio: Radio }) {
  const t = useTranslations("signal.lab.radio")
  const format = useFormatter()
  const readings = receive(radio, RECEIVED_SYMBOLS)
  const wrong = readings.filter((reading) => reading.wrong).length / readings.length
  return (
    <>
      <div className="mb-3 flex items-center gap-5">
        <Constellation scheme={radio.scheme} readings={readings} />
        <dl className="space-y-3">
          <Figure label={t("bitsPerSymbol")} value={String(SCHEMES[radio.scheme].bitsPerSymbol)} />
          <Figure
            label={t("wrongSymbols")}
            value={format.number(wrong, { style: "percent", maximumFractionDigits: 1 })}
          />
        </dl>
      </div>
      <RateLimit rate={radioRate(radio)} limit={radioCapacity(radio)} scale={RADIO_RATE_SCALE} />
    </>
  )
}

export function RadioControls({ radio, onChange }: { radio: Radio, onChange: (next: Radio) => void }) {
  const t = useTranslations("signal.lab")
  return (
    <>
      <label className="control">
        {t("radio.scheme")}
        <select
          value={radio.scheme}
          onChange={({ target }) => onChange({ ...radio, scheme: target.value as SchemeId })}
        >
          {SCHEME_IDS.map((id) => (
            <option key={id} value={id}>
              {t(`schemes.${id}.name`)}
            </option>
          ))}
        </select>
      </label>
      <label className="control">
        <span>{t.rich("radio.bandwidth", { value: radio.bandwidth, ...TAGS })}</span>
        <input
          type="range"
          {...RADIO_BANDWIDTH_RANGE}
          value={radio.bandwidth}
          onChange={({ target }) => onChange({ ...radio, bandwidth: target.valueAsNumber })}
        />
      </label>
      <label className="control">
        <span>{t.rich("radio.snr", { value: radio.snr, ...TAGS })}</span>
        <input
          type="range"
          {...RADIO_SNR_RANGE}
          value={radio.snr}
          onChange={({ target }) => onChange({ ...radio, snr: target.valueAsNumber })}
        />
      </label>
    </>
  )
}

export function ModulatedWave({ scheme }: { scheme: SchemeId }) {
  const t = useTranslations("signal.lab")
  return (
    <>
      <BitRow bits={MODULATED_BITS} />
      <WaveChart
        label={t("radio.wave", { bits: MODULATED_BITS, scheme: t(`schemes.${scheme}.name`) })}
        curves={[{ valueAt: (progress) => modulate(scheme, MODULATED_BITS, progress), className: "stroke-chart-amber" }]}
        divisions={MODULATED_BITS.length / SCHEMES[scheme].bitsPerSymbol}
        className="h-20"
      />
    </>
  )
}
