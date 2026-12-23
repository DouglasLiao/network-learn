import { RATE_SCALE } from "@/constants/signal"
import { bitRate, capacity, type LineConfig } from "@/engines/signal/channel"
import { cssColor } from "@/lib/colors"

const toMega = (bitsPerSecond: number) => bitsPerSecond / 1e6

const formatMega = (value: number) =>
  toMega(value).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Rate in use against the most that the cable could ever carry. */
export default function RateLimit({ config }: { config: LineConfig }) {
  const rate = bitRate(config)
  const limit = capacity(config)
  const bars = [
    { label: "Taxa usada", value: rate, color: cssColor("chart-amber") },
    { label: "Limite de Shannon", value: limit, color: cssColor("chart-violet") },
  ]

  return (
    <>
      <h2 className="mb-2 font-display text-lg font-semibold">Taxa e limite, em Mb/s</h2>
      <dl className="space-y-1.5 text-sm">
        {bars.map(({ label, value, color }) => (
          <div key={label} className="grid grid-cols-[8rem_minmax(0,1fr)_2rem] items-center gap-2">
            <dt>{label}</dt>
            <dd aria-hidden="true">
              <span
                className="block h-3 rounded-r-sm"
                style={{ width: `${Math.min(100, (toMega(value) / RATE_SCALE) * 100)}%`, backgroundColor: color }}
              />
            </dd>
            <dd className="text-right font-semibold tabular-nums">{formatMega(value)}</dd>
          </div>
        ))}
      </dl>
      <p aria-live="polite" className="mt-2 min-h-10 text-sm text-ink-soft">
        {rate > limit
          ? "A taxa passou do limite. Nenhuma técnica evita erros aqui."
          : "A taxa cabe no limite. Se ainda houver erros, um código corretor pode resolver."}
      </p>
    </>
  )
}
