import { useTranslations } from "next-intl"

import { CUT_ZONE_COLORS, CUT_ZONES } from "@/constants/email"
import { LINES, zoneAt, type RelayState } from "@/engines/email/relay"
import { cssColor } from "@/lib/colors"

/** The lines of a connection in order, colored by who answers for the message once each one arrives. */
export default function ConnectionStrip({ relay }: { relay: RelayState }) {
  const t = useTranslations("email-relay.lab")
  const heard = relay.open?.heard ?? 0
  return (
    <div className="mt-2 text-sm">
      <div className="flex gap-0.5" aria-hidden="true">
        {LINES.map(({ id }, i) => {
          const color = cssColor(CUT_ZONE_COLORS[zoneAt(i + 1)])
          return <span key={id} className="h-3 flex-1 border-2" style={{ borderColor: color, backgroundColor: i < heard ? color : undefined }} />
        })}
      </div>
      <p className="mt-1.5 min-h-10 sm:min-h-5">{t(`risk.${relay.open ? zoneAt(heard) : "none"}`)}</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 text-xs text-ink-soft">
        {CUT_ZONES.map((zone) => (
          <li key={zone} className="flex items-center gap-1.5">
            <span className="size-2.5" style={{ backgroundColor: cssColor(CUT_ZONE_COLORS[zone]) }} aria-hidden="true" />
            {t(`zones.${zone}`)}
          </li>
        ))}
      </ul>
    </div>
  )
}
