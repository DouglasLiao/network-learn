"use client"

import { useTranslations } from "next-intl"

import { DATA, GENERATOR } from "@/constants/link"
import { corrupt, divide, isIntact, remainder, type Bits } from "@/engines/link/crc"
import { NO_ERROR, SENT } from "@/engines/link/lesson-frame"

function verdictOf(received: Bits, damaged: boolean) {
  if (!isIntact(received, GENERATOR)) return "rejected"
  return damaged ? "unnoticed" : "accepted"
}

/** Each subtraction of the long division, aligned the way it is done on paper. */
function writeDivision(received: Bits) {
  const lines = divide(received, GENERATOR).flatMap(({ offset, result }) => [" ".repeat(offset) + GENERATOR, result])
  return [received, ...lines].join("\n")
}

type CrcPanelProps = {
  /** Bits that noise will flip, marked with 1. */
  error: Bits
  onChange: (error: Bits) => void
}

/** The bits that go through the cable. Choosing one flips it, as noise would. */
export default function CrcPanel({ error, onChange }: CrcPanelProps) {
  const t = useTranslations("link.lab.crc")
  const received = corrupt(SENT, error)
  const damaged = error !== NO_ERROR
  const flip = (i: number) => onChange(error.slice(0, i) + (error[i] === "1" ? "0" : "1") + error.slice(i + 1))

  return (
    <>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold">{t("title")}</h2>
        <button
          type="button"
          className="min-h-6 cursor-pointer text-sm underline underline-offset-3 disabled:cursor-default disabled:opacity-40"
          disabled={!damaged}
          onClick={() => onChange(NO_ERROR)}
        >
          {t("undo")}
        </button>
      </div>
      <div role="group" aria-label={t("bits")} className="flex gap-0.5">
        {Array.from(received, (bit, i) => {
          const isData = i < DATA.length
          return (
            <button
              key={i}
              type="button"
              aria-pressed={error[i] === "1"}
              aria-label={t(isData ? "dataBit" : "crcBit", { position: i + 1, value: bit })}
              onClick={() => flip(i)}
              className={`bit ${i === DATA.length ? "ml-2" : ""}`}
              data-part={isData ? "data" : "crc"}
            >
              {bit}
            </button>
          )
        })}
      </div>
      <div aria-hidden="true" className="mt-1 flex gap-0.5 text-xs text-ink-soft">
        <span style={{ flex: DATA.length }}>{t("data")}</span>
        <span className="ml-2" style={{ flex: SENT.length - DATA.length }}>
          CRC
        </span>
      </div>
      <p aria-live="polite" className="mt-2 min-h-10 text-sm">
        {t.rich("remainder", {
          generator: GENERATOR,
          remainder: remainder(received, GENERATOR),
          code: (text) => <strong className="font-mono">{text}</strong>,
        })}{" "}
        {t(verdictOf(received, damaged))}
      </p>
      <details className="mt-1 text-sm">
        <summary className="cursor-pointer py-0.5 text-ink-soft hover:text-ink">{t("show")}</summary>
        <pre
          tabIndex={0}
          role="region"
          aria-label={t("division")}
          className="mt-2 max-h-36 overflow-auto bg-night p-2 font-mono text-xs leading-5"
        >
          {writeDivision(received)}
        </pre>
      </details>
    </>
  )
}
