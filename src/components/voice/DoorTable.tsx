import { useTranslations } from "next-intl"

import { HELPER, type Talker } from "@/constants/voice"
import type { PathState } from "@/engines/voice/traversal"

/** Ports that each router lent, and who may answer by them. */
export default function DoorTable({ state: { doors, told, network } }: { state: PathState }) {
  const t = useTranslations("voice-security.lab")
  const sides: { who: Talker, title: string }[] = [
    { who: "ana", title: t("places.routerA") },
    { who: "beto", title: t("places.routerB") },
  ]
  return (
    <div className="min-h-60 space-y-3 text-sm">
      {sides.map(({ who, title }) => (
        <section key={who}>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <p className="text-xs text-ink-soft">
            {told
              ? t.rich("doors.told", {
                  address: told[who],
                  code: (address) => <code className="font-mono text-ink">{address}</code>,
                })
              : t("doors.untold")}
          </p>
          <table className="mt-1 w-full">
            <thead>
              <tr className="text-left text-xs text-ink-soft">
                <th scope="col" className="font-normal">
                  {t("doors.open")}
                </th>
                <th scope="col" className="text-right font-normal">
                  {t("doors.guests")}
                </th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              {doors[who].map(({ outside, guests }) => (
                <tr key={outside} className="border-t border-ink/15 align-top">
                  <td className="py-1">{outside}</td>
                  <td className="py-1 text-right">
                    {guests.map((guest) => (
                      <span key={guest} className="block">
                        {guest === HELPER ? t("places.server") : guest}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
              {doors[who].length === 0 && (
                <tr className="border-t border-ink/15 text-ink-muted">
                  <td className="py-1" colSpan={2}>
                    {t(who === "beto" && network === "public" ? "doors.noBarrier" : "doors.none")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  )
}
