import { useTranslations } from "next-intl"

import { SAMPLES_PER_SYMBOL, TRACE } from "@/constants/signal"
import { attenuation, type LineConfig, type Transmission } from "@/engines/signal/channel"
import { CODECS } from "@/engines/signal/line-codes"

const { range, width } = TRACE

/**
 * Height of a voltage in the drawing. Math.log and Math.cos may differ in the last digit between the server and the
 * browser, so without rounding React would report that the two drawings do not match.
 */
const heightOf = (voltage: number) => Number((-voltage).toFixed(3))

type TraceProps = {
  samples: readonly number[]
  className: string
  /** Voltages that the receiver compares the signal with. */
  thresholds?: readonly number[]
  bits: number
}

/** Steps of voltage, one per sample. */
export function Trace({ samples, className, thresholds = [], bits }: TraceProps) {
  const x = (i: number) => (i / samples.length) * width
  const path = samples.map((value, i) => `${i === 0 ? "M" : "V"}${i === 0 ? `0 ${heightOf(value)}` : heightOf(value)}H${x(i + 1)}`).join("")
  const symbols = thresholds.length === 0 ? 0 : samples.length / SAMPLES_PER_SYMBOL

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 ${-range} ${width} ${2 * range}`}
      preserveAspectRatio="none"
      className="h-12 w-full bg-night *:[vector-effect:non-scaling-stroke]"
    >
      {Array.from({ length: bits - 1 }, (_, i) => (
        <path key={i} d={`M${((i + 1) / bits) * width} ${-range}V${range}`} className="stroke-ink/15" />
      ))}
      {thresholds.map((level) => (
        <path key={level} d={`M0 ${heightOf(level)}H${width}`} className="stroke-ink-muted" strokeDasharray="4 4" />
      ))}
      <path d={path} className={className} fill="none" strokeWidth="2" strokeLinejoin="round" />
      {Array.from({ length: symbols }, (_, i) => {
        const at = x((i + 0.5) * SAMPLES_PER_SYMBOL + 0.5)
        return <path key={i} d={`M${at} ${range - 0.35}V${range}`} className="stroke-ink" strokeWidth="2" />
      })}
    </svg>
  )
}

/** Bits spread evenly over the drawing below or above them. */
export function BitRow({ bits, errors = [] }: { bits: string, errors?: readonly number[] }) {
  return (
    <div aria-hidden="true" className="flex font-mono text-sm leading-5">
      {Array.from(bits, (bit, i) => (
        <span
          key={i}
          className={`flex-1 text-center ${errors.includes(i) ? "bg-danger font-bold text-night" : ""}`}
        >
          {bit}
        </span>
      ))}
    </div>
  )
}

type OscilloscopeProps = { bits: string, config: LineConfig, transmission: Transmission }

/** The signal at both ends of the cable, over the bits it stands for. */
export default function Oscilloscope({ bits, config, transmission }: OscilloscopeProps) {
  const t = useTranslations("signal.lab.trace")
  const { sent, received, decoded, errors } = transmission
  const gain = attenuation(config.repeater ? config.distance / 2 : config.distance)

  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 text-sm">
      <span className="text-ink-soft">{t("bits")}</span>
      <BitRow bits={bits} />
      <span className="text-ink-soft">{t("sent")}</span>
      <Trace samples={sent} className="stroke-chart-amber" bits={bits.length} />
      <span className="text-ink-soft">{t("received")}</span>
      <Trace
        samples={received}
        className="stroke-chart-teal"
        thresholds={CODECS[config.code].thresholds.map((level) => level * gain)}
        bits={bits.length}
      />
      <span className="text-ink-soft">{t("read")}</span>
      <BitRow bits={decoded} errors={errors} />
    </div>
  )
}
