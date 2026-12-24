import { useTranslations } from "next-intl"

import { FILTER_TESTS, FLOOD, SWEEP, type FilterTestId } from "@/constants/ping"
import type { Reports } from "@/engines/ping/filter"

/** Result of each test under the present rules, and whether it is what the owner of the network wants. */
export default function FilterResults({ reports: { sweep, flood, page, route } }: { reports: Reports }) {
  const t = useTranslations("ping-filter.lab")
  const results: Record<FilterTestId, { good: boolean, text: string } | undefined> = {
    sweep: sweep && {
      good: sweep.found === 0,
      text:
        sweep.found === 0 ? t("results.hidden") : t("results.found", { found: sweep.found, total: SWEEP.inUse.length }),
    },
    flood: flood && {
      good: flood.passed < FLOOD.requests,
      text: t("results.entered", { passed: flood.passed, total: FLOOD.requests }),
    },
    page: page && {
      good: page.delivered,
      text: page.delivered ? t("results.delivered", { size: page.size }) : t("results.stuck"),
    },
    route: route && {
      good: !route.hops.includes(null),
      text: route.hops.map((hop) => (hop ? t(`places.${hop}`) : "*")).join(", "),
    },
  }

  return (
    <>
      <table className="w-full text-sm">
        <caption className="mb-1 text-left font-display text-lg font-semibold">{t("results.title")}</caption>
        <tbody>
          {FILTER_TESTS.map((id) => {
            const result = results[id]
            return (
              <tr key={id} className="h-7 border-t border-ink/15">
                <th scope="row" className="text-left font-normal text-ink-soft">
                  {t(`tests.${id}`)}
                </th>
                <td>{result?.text ?? t("results.none")}</td>
                <td className={`text-right font-semibold ${result?.good ? "text-layer-network" : "text-danger-soft"}`}>
                  {result && t(result.good ? "results.good" : "results.bad")}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-ink-soft">{t("results.note")}</p>
    </>
  )
}
