import { JOIN_PHASES, JOIN_STEPS } from "@/constants/wifi"
import type { Join } from "@/engines/wifi/join"

/** Enough to tell two values apart. */
const BYTES_SHOWN = 6
const hex = (bytes: Uint8Array) =>
  `${Array.from(bytes.slice(0, BYTES_SHOWN), (byte) => byte.toString(16).padStart(2, "0")).join(" ")}…`

const positionOf = (id: string) => JOIN_STEPS.findIndex((step) => step.id === id)

/** The ten messages, by phase. The ones that never happened stay dim. */
export function JoinProgress({ shown, current }: { shown: number, current: number | undefined }) {
  return (
    <ol className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
      {JOIN_PHASES.map(({ id: phase, name: phaseName }) => (
        <li key={phase}>
          <h3 className="font-display font-semibold">{phaseName}</h3>
          <ol className="flex flex-wrap gap-1">
            {JOIN_STEPS.map((step, position) => {
              if (step.phase !== phase) return null
              const happened = position < shown
              const look =
                position === current
                  ? "border-packet bg-packet font-semibold text-night"
                  : happened
                    ? "border-ink/60"
                    : "border-dashed border-ink-muted/50 text-ink-muted"
              return (
                <li key={step.id} className={`border px-1.5 py-0.5 text-xs ${look}`}>
                  {step.name}
                  {!happened && <span className="sr-only"> (não enviada)</span>}
                </li>
              )
            })}
          </ol>
        </li>
      ))}
    </ol>
  )
}

/** What went through the air, side by side with what each computer calculated and kept. */
export function KeyTable({ attempt, shown }: { attempt: Join | null, shown: number }) {
  const after = (id: string, value: Uint8Array | undefined) =>
    value && shown > positionOf(id) ? hex(value) : "…"
  const onAir = [
    { name: "Número do roteador", value: after("key-1", attempt?.capture.routerNonce) },
    { name: "Número do notebook", value: after("key-2", attempt?.capture.laptopNonce) },
    { name: "Assinatura", value: after("key-2", attempt?.capture.proof) },
  ]
  const kept = [
    { name: "Chave da rede", value: after("probe-response", attempt?.master) },
    { name: "Chave da sessão", value: after("key-1", attempt?.session) },
  ]

  return (
    <>
      {[
        { title: "Passou pelo ar", rows: onAir },
        { title: "Nunca saiu do notebook", rows: kept },
      ].map(({ title, rows }) => (
        <section key={title} className="mb-3">
          <h2 className="mb-1 font-display text-lg font-semibold">{title}</h2>
          <dl className="space-y-0.5 bg-night p-2 text-xs">
            {rows.map(({ name, value }) => (
              <div key={name} className="flex justify-between gap-3">
                <dt className="text-ink-soft">{name}</dt>
                <dd className="font-mono">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  )
}
