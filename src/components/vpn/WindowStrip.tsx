import { useTranslations } from "next-intl"

import { REPLAY_WINDOW, STRIP_LENGTH } from "@/constants/vpn"
import { highestOf, type GatewayState } from "@/engines/vpn/gateway"

/** Numbers as the gateway sees them: the ones that came, the ones still accepted and the ones too old. */
export default function WindowStrip({ state }: { state: GatewayState }) {
  const t = useTranslations("vpn-gateway.lab.strip")
  const highest = highestOf(state)
  const last = Math.max(STRIP_LENGTH, highest + 1)
  const oldest = highest - REPLAY_WINDOW + 1
  const numbers = Array.from({ length: STRIP_LENGTH }, (_, i) => last - STRIP_LENGTH + 1 + i)

  if (state.protection === "none") {
    return <p className="min-h-14 text-sm text-ink-soft">{t("noNumbers")}</p>
  }
  return (
    <div className="min-h-14">
      <ol aria-label={t("label")} className="flex gap-0.5">
        {numbers.map((number) => {
          const arrived = state.accepted.includes(number)
          const inside = highest > 0 && number >= oldest && number <= highest
          return (
            <li
              key={number}
              className={`flex-1 border-2 py-0.5 text-center text-xs tabular-nums ${
                inside ? "border-packet" : "border-ink/20"
              } ${arrived ? "bg-layer-network text-night" : "text-ink-soft"}`}
            >
              {number}
              <span className="sr-only">
                {`, ${t(arrived ? "arrived" : number < oldest ? "tooOld" : "missing")}`}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-1.5 text-xs text-ink-soft">
        {t("note", { window: REPLAY_WINDOW })}
      </p>
    </div>
  )
}
