import { useTranslations } from "next-intl"

import { JOIN_PHASES, JOIN_STEPS } from "@/constants/wifi"
import type { Join } from "@/engines/wifi/join"

/** Enough to tell two values apart. */
const BYTES_SHOWN = 6
const hex = (bytes: Uint8Array) =>
  `${Array.from(bytes.slice(0, BYTES_SHOWN), (byte) => byte.toString(16).padStart(2, "0")).join(" ")}…`

const positionOf = (id: string) => JOIN_STEPS.findIndex((step) => step.id === id)

/** The ten messages, by phase. The ones that never happened stay dim. */
export function JoinProgress({ shown, current }: { shown: number, current: number | undefined }) {
  const t = useTranslations("wifi-join.lab")
  return (
    <ol className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
      {JOIN_PHASES.map((phase) => (
        <li key={phase}>
          <h3 className="font-display font-semibold">{t(`phases.${phase}`)}</h3>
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
                  {t(`steps.${step.id}.name`)}
                  {!happened && <span className="sr-only">{` ${t("notSent")}`}</span>}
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
  const t = useTranslations("wifi-join.lab.keys")
  const after = (id: string, value: Uint8Array | undefined) =>
    value && shown > positionOf(id) ? hex(value) : "…"
  const onAir = [
    { id: "routerNonce", value: after("key-1", attempt?.capture.routerNonce) },
    { id: "laptopNonce", value: after("key-2", attempt?.capture.laptopNonce) },
    { id: "proof", value: after("key-2", attempt?.capture.proof) },
  ] as const
  const kept = [
    { id: "master", value: after("probe-response", attempt?.master) },
    { id: "session", value: after("key-1", attempt?.session) },
  ] as const

  return (
    <>
      {([["onAir", onAir], ["kept", kept]] as const).map(([part, rows]) => (
        <section key={part} className="mb-3">
          <h2 className="mb-1 font-display text-lg font-semibold">{t(part)}</h2>
          <dl className="space-y-0.5 bg-night p-2 text-xs">
            {rows.map(({ id, value }) => (
              <div key={id} className="flex justify-between gap-3">
                <dt className="text-ink-soft">{t(id)}</dt>
                <dd className="font-mono">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  )
}
