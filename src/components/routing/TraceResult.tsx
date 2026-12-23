import type { Trace } from "@/engines/routing/traffic"

import { describeHop } from "./describe"

/** Output of a traceroute: who answered to each time to live. */
export default function TraceResult({ trace: { hops } }: { trace: Trace }) {
  return (
    <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {hops.map((hop) => {
        const { who, what } = describeHop(hop)
        return (
          <li
            key={hop.ttl}
            className={`border-2 px-2 py-0.5 ${hop.result === "arrived" ? "border-done" : "border-ink/25"}`}
          >
            <span className="font-mono text-sm">{`TTL ${hop.ttl}: ${who}`}</span>
            <span className="block text-xs text-ink-soft">{what}</span>
          </li>
        )
      })}
    </ol>
  )
}
