import Figure from "@/components/lesson/Figure"
import { SAMPLED_TIME, SAMPLING_RATE_RANGE, SIGNAL_FREQUENCY_RANGE } from "@/constants/signal"
import { isFaithful, rebuiltFrequency, sampleTimes, waveAt, type Sampling } from "@/engines/signal/sampling"

import WaveChart from "./WaveChart"

export function describeSampling(sampling: Sampling) {
  const { signal, rate } = sampling
  if (isFaithful(sampling)) {
    return { name: "Sinal recuperado", detail: `São mais de duas amostras por ciclo. Só uma onda de ${signal} kHz passa por elas.` }
  }
  const rebuilt = Math.abs(rebuiltFrequency(sampling))
  if (rate === 2 * signal) {
    return { name: "Bem no limite", detail: "Duas amostras por ciclo podem cair todas no zero. É preciso um pouco mais." }
  }
  return {
    name: "Sinal errado",
    detail:
      rebuilt === 0
        ? "Todas as amostras têm o mesmo valor. A onda some."
        : `Uma onda de ${rebuilt} kHz passa pelos mesmos pontos, e é ela que o destinatário reconstrói.`,
  }
}

export function SamplingDetails({ sampling }: { sampling: Sampling }) {
  const { signal, rate } = sampling
  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label="Amostras por ciclo" value={(rate / signal).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} />
        <Figure label="Nyquist pede mais de" value={`${2 * signal} mil/s`} />
        <Figure label="Reconstruído" value={`${Math.abs(rebuiltFrequency(sampling))} kHz`} />
      </dl>
      <h2 className="font-display text-lg font-semibold">Quanto isso custa em bits</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {`Com 8 bits por amostra, esta escolha gera ${rate * 8} kb/s. O telefone usa 8 mil amostras por segundo, para voz de até 4 kHz: 64 kb/s.`}
      </p>
    </>
  )
}

export function SamplingControls({ sampling, onChange }: { sampling: Sampling, onChange: (next: Sampling) => void }) {
  return (
    <>
      <label className="control">
        <span>
          Sinal: <strong>{sampling.signal} kHz</strong>
        </span>
        <input
          type="range"
          {...SIGNAL_FREQUENCY_RANGE}
          value={sampling.signal}
          onChange={({ target }) => onChange({ ...sampling, signal: target.valueAsNumber })}
        />
      </label>
      <label className="control">
        <span>
          Amostras: <strong>{sampling.rate} mil/s</strong>
        </span>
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
  const rebuilt = rebuiltFrequency(sampling)
  return (
    <WaveChart
      label={`Sinal de ${sampling.signal} kHz e o sinal de ${Math.abs(rebuilt)} kHz reconstruído das amostras`}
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
