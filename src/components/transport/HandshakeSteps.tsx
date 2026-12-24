import { useTranslations } from "next-intl"
import { Check } from "lucide-react"

import { OPENING, type ConnectionSnapshot } from "@/engines/transport/connection"

/** The three messages that open the connection, and how far it got. */
export default function HandshakeSteps({ snapshot }: { snapshot: ConnectionSnapshot }) {
  const t = useTranslations("transport.lab.opening")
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
                  <span className="sr-only">{t("arrived")}</span>
                </>
              )}
              {travelling && <span className="font-sans text-xs font-normal text-ink-soft">{t("travelling")}</span>}
            </p>
            <p className="font-mono text-xs text-ink-soft">
              seq={seq}
              {ack !== null && ` ack=${ack}`}
            </p>
            <p className="mt-1 text-ink-soft">{t(`meaning${i as 0 | 1 | 2}`)}</p>
          </li>
        )
      })}
    </ol>
  )
}
