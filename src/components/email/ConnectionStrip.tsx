import { CUT_ZONES, type CutZone } from "@/constants/email"
import { LINES, zoneAt, type RelayState } from "@/engines/email/relay"
import { cssColor } from "@/lib/colors"

import { describeRisk } from "./describe-relay"

const ZONES = Object.keys(CUT_ZONES) as CutZone[]

/** The lines of a connection in order, colored by who answers for the message once each one arrives. */
export default function ConnectionStrip({ relay }: { relay: RelayState }) {
  const heard = relay.open?.heard ?? 0
  return (
    <div className="mt-2 text-sm">
      <div className="flex gap-0.5" aria-hidden="true">
        {LINES.map(({ text }, i) => {
          const color = cssColor(CUT_ZONES[zoneAt(i + 1)].color)
          return <span key={text} className="h-3 flex-1 border-2" style={{ borderColor: color, backgroundColor: i < heard ? color : undefined }} />
        })}
      </div>
      <p className="mt-1.5 min-h-10 sm:min-h-5">{describeRisk(relay)}</p>
      <ul className="mt-1 flex flex-wrap gap-x-4 text-xs text-ink-soft">
        {ZONES.map((zone) => (
          <li key={zone} className="flex items-center gap-1.5">
            <span className="size-2.5" style={{ backgroundColor: cssColor(CUT_ZONES[zone].color) }} aria-hidden="true" />
            {CUT_ZONES[zone].label}
          </li>
        ))}
      </ul>
    </div>
  )
}
