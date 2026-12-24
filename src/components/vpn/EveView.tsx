import { useTranslations } from "next-intl"

import { ADDRESSES, type Protection } from "@/constants/vpn"

/** What a spy sees of any sealed packet: bytes with no pattern. */
const NOISE = "9f 3a c1 07 e8 5d 22 b4 6e 91 0c d7"

/** The latest packet, as copied by whoever is on the way. */
export default function EveView({ protection, number }: { protection: Protection, number: number | null }) {
  const t = useTranslations("vpn-gateway.lab")
  const sealed = protection === "esp"
  const rows = [
    [t("view.outer"), `${ADDRESSES.cafe} → ${ADDRESSES.gateway}`],
    [t("view.number"), protection === "none" ? t("view.noNumber") : String(number ?? "–")],
    [t("view.inner"), sealed ? t("view.sealed") : `${ADDRESSES.tunnel} → ${ADDRESSES.internal}`],
    [t("view.content"), sealed ? NOISE : t("order.original")],
  ]
  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">{t("view.title")}</h2>
      <table className="mb-3 w-full text-sm">
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name} className="border-t border-ink/15">
              <th scope="row" className="py-0.5 pr-3 text-left font-normal text-ink-soft">
                {name}
              </th>
              <td className="text-right font-mono text-xs">{number === null ? "–" : value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
