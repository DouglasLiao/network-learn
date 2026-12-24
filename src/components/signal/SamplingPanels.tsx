import { useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import Figure from "@/components/lesson/Figure"
import { SAMPLED_TIME, SAMPLING_RATE_RANGE, SIGNAL_FREQUENCY_RANGE } from "@/constants/signal"
import { TAGS } from "@/content/rich"
import { isFaithful, rebuiltFrequency, sampleTimes, waveAt, type Sampling } from "@/engines/signal/sampling"
import { useDecimal } from "@/hooks/useDecimal"

import WaveChart from "./WaveChart"

/** Whether the samples are enough to rebuild the signal. */
export function SamplingResult({ sampling }: { sampling: Sampling }) {
  const t = useTranslations("signal.lab.sampling")
  const { signal, rate } = sampling
  const rebuilt = Math.abs(rebuiltFrequency(sampling))
  const id = isFaithful(sampling) ? "faithful" : rate === 2 * signal ? "limit" : rebuilt === 0 ? "flat" : "alias"
  return <EventText name={t(`${id}.name`)} detail={t(`${id}.detail`, { signal, rebuilt })} />
}

export function SamplingDetails({ sampling }: { sampling: Sampling }) {
  const t = useTranslations("signal.lab.sampling")
  const decimal = useDecimal()
  const { signal, rate } = sampling
  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label={t("perCycle")} value={decimal(rate / signal)} />
        <Figure label={t("nyquist")} value={t("thousand", { value: 2 * signal })} />
        <Figure label={t("rebuilt")} value={`${Math.abs(rebuiltFrequency(sampling))} kHz`} />
      </dl>
      <h2 className="font-display text-lg font-semibold">{t("cost")}</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {t("costDetail", { rate: rate * 8 })}
      </p>
    </>
  )
}

export function SamplingControls({ sampling, onChange }: { sampling: Sampling, onChange: (next: Sampling) => void }) {
  const t = useTranslations("signal.lab.sampling")
  return (
    <>
      <label className="control">
        <span>{t.rich("signal", { value: sampling.signal, ...TAGS })}</span>
        <input
          type="range"
          {...SIGNAL_FREQUENCY_RANGE}
          value={sampling.signal}
          onChange={({ target }) => onChange({ ...sampling, signal: target.valueAsNumber })}
        />
      </label>
      <label className="control">
        <span>{t.rich("samples", { value: sampling.rate, ...TAGS })}</span>
        <input
          type="range"
          {...SAMPLING_RATE_RANGE}
          value={sampling.rate}
          onChange={({ target }) => onChange({ ...sampling, rate: target.valueAsNumber })}
        />
      </label>
    </>
  )
}

export function SamplingChart({ sampling }: { sampling: Sampling }) {
  const t = useTranslations("signal.lab.sampling")
  const rebuilt = rebuiltFrequency(sampling)
  return (
    <WaveChart
      label={t("chart", { signal: sampling.signal, rebuilt: Math.abs(rebuilt) })}
      curves={[
        { valueAt: (t) => waveAt(sampling.signal, t * SAMPLED_TIME), className: "stroke-chart-amber" },
        { valueAt: (t) => waveAt(rebuilt, t * SAMPLED_TIME), className: "stroke-chart-teal", dashed: true },
      ]}
      dots={sampleTimes(sampling, SAMPLED_TIME).map((time) => ({
        at: time / SAMPLED_TIME,
        value: waveAt(sampling.signal, time),
      }))}
    />
  )
}
