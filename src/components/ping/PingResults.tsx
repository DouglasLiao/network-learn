import Figure from "@/components/lesson/Figure"
import { ATTEMPTS_SHOWN, TARGETS, type TargetId } from "@/constants/ping"
import { summarize } from "@/engines/ping/probe"
import type { Attempt } from "@/hooks/usePing"

import { describeHop, printAttempt, TRACE_NOTE } from "./describe"

/** The numbers that ping prints at the end, and its latest lines. */
export function PingResults({ attempts, target }: { attempts: readonly Attempt[], target: TargetId }) {
  const toTarget = attempts.filter((attempt) => !attempt.trace && attempt.target === target)
  const { sent, received, loss, average } = summarize(
    toTarget.filter(({ method }) => method === "echo").map(({ outcome }) => outcome),
  )

  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label="Enviados" value={String(sent)} />
        <Figure label="Respondidos" value={String(received)} />
        <Figure label="Perda" value={`${loss}%`} />
        <Figure label="RTT médio, em ms" value={average === null ? "…" : String(average)} />
      </dl>
      <h2 className="mb-2 font-display text-lg font-semibold">{`ping ${TARGETS[target].address}`}</h2>
      <ol className="min-h-32 space-y-0.5 bg-night p-2 font-mono text-xs">
        {toTarget.length === 0 && <li className="text-ink-muted">Nada enviado a este alvo ainda.</li>}
        {toTarget.slice(-ATTEMPTS_SHOWN).map((attempt) => (
          <li key={attempt.id}>{printAttempt(attempt)}</li>
        ))}
      </ol>
    </>
  )
}

/** Who answered to each time to live. */
export function TraceTable({ hops, target }: { hops: readonly Attempt[], target: TargetId }) {
  const silent = hops.some(({ outcome }) => outcome.result === "silence")

  return (
    <>
      <h2 className="mb-2 font-display text-lg font-semibold">{`traceroute ${TARGETS[target].address}`}</h2>
      {hops.length === 0 ? (
        <p className="min-h-32 text-sm text-ink-soft">Trace a rota para ver quem responde a cada TTL.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-soft">
              <th scope="col" className="w-10 font-normal">
                TTL
              </th>
              <th scope="col" className="font-normal">
                Quem
              </th>
              <th scope="col" className="font-normal">
                Resposta
              </th>
              <th scope="col" className="text-right font-normal">
                RTT
              </th>
            </tr>
          </thead>
          <tbody>
            {hops.map((hop) => {
              const { who, what, time } = describeHop(hop)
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
      {silent && target === "shop" && <p className="mt-2 text-xs text-ink-soft">{TRACE_NOTE}</p>}
      {silent && target === "quiet" && (
        <p className="mt-2 text-xs text-ink-soft">
          Depois da Borda, só silêncio: o servidor descarta o pedido, e o traceroute insiste até o limite.
        </p>
      )}
    </>
  )
}
