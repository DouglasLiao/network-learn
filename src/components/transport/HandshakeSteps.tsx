import { Check } from "lucide-react"

import { OPENING, type ConnectionSnapshot } from "@/engines/transport/connection"

const MEANING = [
  "O cliente pede para conversar e diz de onde vai contar.",
  "O servidor aceita, confirma e diz de onde ele vai contar.",
  "O cliente confirma. Os dois sabem que o outro ouve.",
]

/** The three messages that open the connection, and how far it got. */
export default function HandshakeSteps({ snapshot }: { snapshot: ConnectionSnapshot }) {
  const { opened, control } = snapshot
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {OPENING.map(({ flags, seq, ack }, i) => {
        const done = i < opened
        const travelling = i === opened && control !== null
        return (
          <li
            key={i}
            aria-current={i === opened ? "step" : undefined}
            className={`border-2 p-2.5 text-sm ${i === opened ? "border-ink" : "border-ink/25"}`}
          >
            <p className="flex items-center justify-between font-display text-lg leading-tight font-semibold">
              {flags}
              {done && (
                <>
                  <Check aria-hidden="true" className="size-4 text-done" strokeWidth={3} />
                  <span className="sr-only">chegou</span>
                </>
              )}
              {travelling && <span className="font-sans text-xs font-normal text-ink-soft">a caminho</span>}
            </p>
            <p className="font-mono text-xs text-ink-soft">
              seq={seq}
              {ack !== null && ` ack=${ack}`}
            </p>
            <p className="mt-1 text-ink-soft">{MEANING[i]}</p>
          </li>
        )
      })}
    </ol>
  )
}
