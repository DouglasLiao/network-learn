import { useTranslations } from "next-intl"

import { CELL_STATES, STRIP_CELLS, STRIP_PAST_CELLS } from "@/constants/transport"
import type { TcpSnapshot } from "@/engines/transport/simulation"

type CellState = (typeof CELL_STATES)[number] | "outside"

function senderState(seq: number, { base, nextSeq, window, size }: TcpSnapshot): CellState {
  if (seq >= size) return "outside"
  if (seq < base) return "confirmed"
  if (seq < nextSeq) return "in-flight"
  return seq < base + window ? "available" : "outside"
}

function receiverState(seq: number, { expected, buffered }: TcpSnapshot): CellState {
  if (seq < expected) return "confirmed"
  if (buffered.includes(seq)) return "buffered"
  return buffered.some((held) => held > seq) ? "missing" : "outside"
}

/** Sequence space seen from both ends. The sender's window slides as ACKs arrive. */
export default function WindowStrip({ snapshot }: { snapshot: TcpSnapshot }) {
  const t = useTranslations("transport.lab.strip")
  const first = Math.max(0, snapshot.base - STRIP_PAST_CELLS)
  const segments = Array.from({ length: STRIP_CELLS }, (_, i) => first + i)
  const rows = [
    { label: t("sender"), stateOf: senderState },
    { label: t("receiver"), stateOf: receiverState },
  ]

  return (
    <figure>
      <p className="sr-only">
        {t("summary", {
          base: snapshot.base,
          inFlight: snapshot.inFlight,
          buffered: snapshot.buffered.length,
        })}
      </p>
      <div aria-hidden="true" className="space-y-1 overflow-x-auto">
        {rows.map(({ label, stateOf }) => (
          <div key={label} className="flex min-w-[44rem] items-center gap-2">
            <span className="w-24 shrink-0 text-sm text-ink-soft">{label}</span>
            <div className="flex flex-1 gap-0.5">
              {segments.map((seq) => (
                <span key={seq} data-state={stateOf(seq, snapshot)} className="segment">
                  {seq < snapshot.size && seq}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
        {CELL_STATES.map((state) => (
          <span key={state} className="flex items-center gap-1.5">
            <span data-state={state} className="segment size-3 flex-none" aria-hidden="true" />
            {t(state)}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
