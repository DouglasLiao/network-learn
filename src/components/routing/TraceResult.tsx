import { useTranslations } from "next-intl"

import type { Trace } from "@/engines/routing/traffic"

/** Output of a traceroute: who answered to each time to live. */
export default function TraceResult({ trace: { hops } }: { trace: Trace }) {
  const t = useTranslations("routing.lab.trace")
  return (
    <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {hops.map(({ ttl, router, result }) => {
        const who = { waiting: "…", lost: "*", arrived: t("server"), expired: router, unreachable: router }[result]
        return (
          <li key={ttl} className={`border-2 px-2 py-0.5 ${result === "arrived" ? "border-done" : "border-ink/25"}`}>
            <span className="font-mono text-sm">{`TTL ${ttl}: ${who ?? ""}`}</span>
            <span className="block text-xs text-ink-soft">{t(result)}</span>
          </li>
        )
      })}
    </ol>
  )
}
