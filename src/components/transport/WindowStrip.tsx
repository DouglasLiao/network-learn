import type { TcpSnapshot } from "@/lib/tcp/simulation";

const CELLS = 26;
const PAST_CELLS = 3;

type CellState = "confirmed" | "in-flight" | "available" | "buffered" | "missing" | "outside";

const LEGEND: { state: CellState; label: string }[] = [
  { state: "confirmed", label: "Confirmado ou entregue" },
  { state: "in-flight", label: "Enviado, sem confirmação" },
  { state: "available", label: "Janela livre" },
  { state: "buffered", label: "Guardado fora de ordem" },
  { state: "missing", label: "Faltando" },
];

function senderState(seq: number, { base, nextSeq, window }: TcpSnapshot): CellState {
  if (seq < base) return "confirmed";
  if (seq < nextSeq) return "in-flight";
  return seq < base + window ? "available" : "outside";
}

function receiverState(seq: number, { expected, buffered }: TcpSnapshot): CellState {
  if (seq < expected) return "confirmed";
  if (buffered.includes(seq)) return "buffered";
  return buffered.some((held) => held > seq) ? "missing" : "outside";
}

/** Sequence space seen from both ends. The sender's window slides as ACKs arrive. */
export default function WindowStrip({ snapshot }: { snapshot: TcpSnapshot }) {
  const first = Math.max(0, snapshot.base - PAST_CELLS);
  const segments = Array.from({ length: CELLS }, (_, i) => first + i);
  const rows = [
    { label: "Remetente", stateOf: senderState },
    { label: "Destinatário", stateOf: receiverState },
  ];

  return (
    <figure>
      <p className="sr-only">
        {`Segmentos até ${snapshot.base} confirmados; ${snapshot.inFlight} sem confirmação; ${snapshot.buffered.length} guardados fora de ordem no destinatário.`}
      </p>
      <div aria-hidden="true" className="space-y-1 overflow-x-auto">
        {rows.map(({ label, stateOf }) => (
          <div key={label} className="flex min-w-[44rem] items-center gap-2">
            <span className="w-24 shrink-0 text-sm text-ink-soft">{label}</span>
            <div className="flex flex-1 gap-0.5">
              {segments.map((seq) => (
                <span key={seq} data-state={stateOf(seq, snapshot)} className="segment">
                  {seq}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
        {LEGEND.map(({ state, label }) => (
          <span key={state} className="flex items-center gap-1.5">
            <span data-state={state} className="segment size-3 flex-none" aria-hidden="true" />
            {label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
