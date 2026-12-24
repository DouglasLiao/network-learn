import { useTranslations } from "next-intl"

import { COMPARED_BYTE, SAMPLES_PER_SYMBOL } from "@/constants/signal"
import { CODECS, type LineCode } from "@/engines/signal/line-codes"

import { BitRow, Trace } from "./Oscilloscope"

const ROWS: readonly { code: LineCode, name: string, className: string }[] = [
  { code: "nrz", name: "NRZ", className: "stroke-chart-amber" },
  { code: "manchester", name: "Manchester", className: "stroke-chart-teal" },
]

/** The same byte in the two codes, one under the other. */
export default function CodeComparison() {
  const t = useTranslations("signal.lab")
  return (
    <div
      role="img"
      aria-label={t("comparison", { byte: COMPARED_BYTE })}
      className="my-3 grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1.5 text-sm"
    >
      <span>{t("trace.bits")}</span>
      <BitRow bits={COMPARED_BYTE} />
      {ROWS.map(({ code, name, className }) => (
        <div key={code} className="contents">
          <span>{name}</span>
          <Trace
            samples={CODECS[code].encode(COMPARED_BYTE).flatMap((level) => Array<number>(SAMPLES_PER_SYMBOL).fill(level))}
            className={className}
            bits={COMPARED_BYTE.length}
          />
        </div>
      ))}
    </div>
  )
}
