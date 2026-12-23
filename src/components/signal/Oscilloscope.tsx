import { attenuation, SAMPLES_PER_SYMBOL, type LineConfig, type Transmission } from "@/lib/signal/channel";
import { CODECS } from "@/lib/signal/line-codes";

/** Volts from the middle to the top of each plot. */
const RANGE = 1.4;
const WIDTH = 160;

type TraceProps = {
  samples: readonly number[];
  className: string;
  /** Voltages that the receiver compares the signal with. */
  thresholds?: readonly number[];
  bits: number;
};

function Trace({ samples, className, thresholds = [], bits }: TraceProps) {
  const x = (i: number) => (i / samples.length) * WIDTH;
  const path = samples.map((value, i) => `${i === 0 ? "M" : "V"}${i === 0 ? `0 ${-value}` : -value}H${x(i + 1)}`).join("");
  const symbols = thresholds.length === 0 ? 0 : samples.length / SAMPLES_PER_SYMBOL;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 ${-RANGE} ${WIDTH} ${2 * RANGE}`}
      preserveAspectRatio="none"
      className="h-12 w-full bg-night *:[vector-effect:non-scaling-stroke]"
    >
      {Array.from({ length: bits - 1 }, (_, i) => (
        <path key={i} d={`M${((i + 1) / bits) * WIDTH} ${-RANGE}V${RANGE}`} className="stroke-ink/15" />
      ))}
      {thresholds.map((level) => (
        <path key={level} d={`M0 ${-level}H${WIDTH}`} className="stroke-ink-muted" strokeDasharray="4 4" />
      ))}
      <path d={path} className={className} fill="none" strokeWidth="2" strokeLinejoin="round" />
      {Array.from({ length: symbols }, (_, i) => {
        const at = x((i + 0.5) * SAMPLES_PER_SYMBOL + 0.5);
        return <path key={i} d={`M${at} ${RANGE - 0.35}V${RANGE}`} className="stroke-ink" strokeWidth="2" />;
      })}
    </svg>
  );
}

function BitRow({ bits, errors = [] }: { bits: string; errors?: readonly number[] }) {
  return (
    <div aria-hidden="true" className="flex font-mono text-sm leading-5">
      {Array.from(bits, (bit, i) => (
        <span
          key={i}
          className={`flex-1 text-center ${errors.includes(i) ? "bg-[#ff4d5a] font-bold text-night" : ""}`}
        >
          {bit}
        </span>
      ))}
    </div>
  );
}

type OscilloscopeProps = { bits: string; config: LineConfig; transmission: Transmission };

/** The signal at both ends of the cable, over the bits it stands for. */
export default function Oscilloscope({ bits, config, transmission }: OscilloscopeProps) {
  const { sent, received, decoded, errors } = transmission;
  const gain = attenuation(config.repeater ? config.distance / 2 : config.distance);

  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 text-sm">
      <span className="text-ink-soft">Bits</span>
      <BitRow bits={bits} />
      <span className="text-ink-soft">Enviado</span>
      <Trace samples={sent} className="stroke-[#c98a1c]" bits={bits.length} />
      <span className="text-ink-soft">Recebido</span>
      <Trace
        samples={received}
        className="stroke-confirmed"
        thresholds={CODECS[config.code].thresholds.map((level) => level * gain)}
        bits={bits.length}
      />
      <span className="text-ink-soft">Lidos</span>
      <BitRow bits={decoded} errors={errors} />
    </div>
  );
}
