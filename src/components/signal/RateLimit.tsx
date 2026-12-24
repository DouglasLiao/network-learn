import { useFormatter, useTranslations } from "next-intl"

import { cssColor } from "@/lib/colors"

/** Both in megabits per second, with the value at the end of the scale. */
type RateLimitProps = { rate: number, limit: number, scale: number }

/** Rate in use against the most that the medium could ever carry. */
export default function RateLimit({ rate, limit, scale }: RateLimitProps) {
  const t = useTranslations("signal.lab.rate")
  const format = useFormatter()
  const bars = [
    { label: t("used"), value: rate, color: cssColor("chart-amber") },
    { label: t("limit"), value: limit, color: cssColor("chart-violet") },
  ]

  return (
    <>
      <h2 className="mb-2 font-display text-lg font-semibold">{t("title")}</h2>
      <dl className="space-y-1.5 text-sm">
        {bars.map(({ label, value, color }) => (
          <div key={label} className="grid grid-cols-[8rem_minmax(0,1fr)_2.75rem] items-center gap-2">
            <dt>{label}</dt>
            <dd aria-hidden="true">
              <span
                className="block h-3 rounded-r-sm"
                style={{ width: `${Math.min(100, (value / scale) * 100)}%`, backgroundColor: color }}
              />
            </dd>
            <dd className="text-right font-semibold tabular-nums">{format.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</dd>
          </div>
        ))}
      </dl>
      <p aria-live="polite" className="mt-2 min-h-10 text-sm text-ink-soft">
        {t(rate > limit ? "above" : "below")}
      </p>
    </>
  )
}
