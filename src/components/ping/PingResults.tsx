import { useTranslations } from "next-intl"

import Figure from "@/components/lesson/Figure"
import { ATTEMPTS_SHOWN, PLACE_ADDRESSES, SILENT_ROUTER, TARGET_ADDRESSES, type TargetId } from "@/constants/ping"
import { summarize } from "@/engines/ping/probe"
import type { Attempt } from "@/hooks/usePing"

/** The numbers that ping prints at the end, and its latest lines. */
export function PingResults({ attempts, target }: { attempts: readonly Attempt[], target: TargetId }) {
  const t = useTranslations("ping-path.lab.results")
  const shared = useTranslations("ping-shared.lab")
  const toTarget = attempts.filter((attempt) => !attempt.trace && attempt.target === target)
  const { sent, received, loss, average } = summarize(
    toTarget.filter(({ method }) => method === "echo").map(({ outcome }) => outcome),
  )

  /** Line of the log, in the words that ping uses. */
  const print = ({ outcome, method }: Attempt) => {
    if (outcome.result === "silence") return shared("timedOut")
    const { time } = outcome
    if (outcome.result !== "answered") return t(outcome.result, { address: PLACE_ADDRESSES[outcome.from] })
    return method === "tcp" ? t("open", { time }) : t("answered", { ttl: outcome.ttl, time })
  }

  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label={t("sent")} value={String(sent)} />
        <Figure label={t("received")} value={String(received)} />
        <Figure label={t("loss")} value={`${loss}%`} />
        <Figure label={t("average")} value={average === null ? "…" : String(average)} />
      </dl>
      <h2 className="mb-2 font-display text-lg font-semibold">{`ping ${TARGET_ADDRESSES[target]}`}</h2>
      <ol className="min-h-32 space-y-0.5 bg-night p-2 font-mono text-xs">
        {toTarget.length === 0 && <li className="text-ink-muted">{t("empty")}</li>}
        {toTarget.slice(-ATTEMPTS_SHOWN).map((attempt) => (
          <li key={attempt.id}>{print(attempt)}</li>
        ))}
      </ol>
    </>
  )
}

/** Who answered to each time to live. */
export function TraceTable({ hops, target }: { hops: readonly Attempt[], target: TargetId }) {
  const t = useTranslations("ping-path.lab.hops")
  const places = useTranslations("ping-shared.lab.places")
  const silent = hops.some(({ outcome }) => outcome.result === "silence")

  const describe = ({ outcome }: Attempt) => {
    if (outcome.result === "silence") return { who: "*", what: t("silence"), time: "" }
    const time = `${outcome.time} ms`
    if (outcome.result === "answered") return { who: t("destination"), what: t("arrived"), time }
    const what = outcome.result === "unreachable" ? t("unreachable") : PLACE_ADDRESSES[outcome.from]
    return { who: places(outcome.from), what, time }
  }

  return (
    <>
      <h2 className="mb-2 font-display text-lg font-semibold">{`traceroute ${TARGET_ADDRESSES[target]}`}</h2>
      {hops.length === 0 ? (
        <p className="min-h-32 text-sm text-ink-soft">{t("empty")}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-soft">
              <th scope="col" className="w-10 font-normal">
                TTL
              </th>
              <th scope="col" className="font-normal">
                {t("who")}
              </th>
              <th scope="col" className="font-normal">
                {t("answer")}
              </th>
              <th scope="col" className="text-right font-normal">
                RTT
              </th>
            </tr>
          </thead>
          <tbody>
            {hops.map((hop) => {
              const { who, what, time } = describe(hop)
              return (
                <tr key={hop.id} className="border-t border-ink/15">
                  <th scope="row" className="py-0.5 text-left font-semibold">
                    {hop.ttl}
                  </th>
                  <td>{who}</td>
                  <td className="font-mono text-xs">{what}</td>
                  <td className="text-right tabular-nums">{time}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {silent && target === "shop" && (
        <p className="mt-2 text-xs text-ink-soft">{t("asterisk", { router: places(SILENT_ROUTER) })}</p>
      )}
      {silent && target === "quiet" && <p className="mt-2 text-xs text-ink-soft">{t("onlySilence")}</p>}
    </>
  )
}
