import { useTranslations } from "next-intl"

import Figure from "@/components/lesson/Figure"
import { SLOT_MICROSECONDS } from "@/constants/link"
import type { MediumState } from "@/engines/link/shared-medium"
import { useDecimal } from "@/hooks/useDecimal"

/** What each station drew after each collision, and the totals. */
export default function BackoffPanel({ state }: { state: MediumState }) {
  const t = useTranslations("link.lab")
  const decimal = useDecimal()
  const inMicroseconds = (slots: number) => decimal(slots * SLOT_MICROSECONDS)
  const { collisions, delivered, waited, draws } = state
  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label={t("delivered")} value={String(delivered)} />
        <Figure label={t("collisions")} value={String(collisions)} />
        <Figure label={t("backoff.wait")} value={inMicroseconds(waited)} />
      </dl>
      <h2 className="font-display text-lg font-semibold">{t("backoff.title")}</h2>
      {draws.length === 0 ? (
        <p className="mt-1 text-sm text-ink-soft">
          {t("backoff.empty")}
        </p>
      ) : (
        <table className="mt-1 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-muted">
              <th scope="col" className="font-normal">
                {t("backoff.who")}
              </th>
              <th scope="col" className="font-normal">
                {t("backoff.collision")}
              </th>
              <th scope="col" className="font-normal">
                {t("backoff.drew")}
              </th>
              <th scope="col" className="font-normal">
                {t("backoff.waits")}
              </th>
            </tr>
          </thead>
          <tbody>
            {draws.map(({ id, station, attempt, slots, most }) => (
              <tr key={id} className="border-t border-ink/15">
                <th scope="row" className="py-0.5 text-left">
                  {station}
                </th>
                <td>{t("backoff.attempt", { attempt })}</td>
                <td>{t("backoff.range", { slots, most })}</td>
                <td className="tabular-nums">{`${inMicroseconds(slots)} µs`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-2 text-xs text-ink-soft">
        {t("backoff.slot", { time: inMicroseconds(1) })}
      </p>
    </>
  )
}
