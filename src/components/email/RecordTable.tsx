import { useTranslations } from "next-intl"

import { EXCHANGERS, PREFERENCES, type ExchangerId, type ListedId, type Preference } from "@/constants/email"
import type { RouteState } from "@/engines/email/exchangers"

import { receivedBy } from "./describe-route"

const COLUMNS = ["record", "priority", "server", "received", "state"] as const
const ROWS = ["main", "backup", "site"] as const satisfies readonly ExchangerId[]

type RecordTableProps = {
  route: RouteState
  disabled: boolean
  onPreference: (id: ListedId, preference: Preference) => void
  onToggle: (id: ExchangerId) => void
}

/** The records of the domain, which can be changed, and what each server received. */
export default function RecordTable({ route, disabled, onPreference, onToggle }: RecordTableProps) {
  const t = useTranslations("email-route.lab.table")
  const { published, preference, up } = route
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{t("caption")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {COLUMNS.map((id) => (
            <th key={id} scope="col" className="pr-2 font-normal">
              {t(`columns.${id}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map((id) => {
          const { short, address } = EXCHANGERS[id]
          return (
            <tr key={id} className="border-t border-ink/15">
              <td className="font-mono text-xs">{id === "site" ? "A" : published ? "MX" : t("deleted")}</td>
              <td className="py-1">
                {id === "site" ? (
                  "–"
                ) : (
                  <select
                    aria-label={t("priorityOf", { host: short })}
                    className="border-2 border-ink-muted bg-night px-1"
                    disabled={disabled || !published}
                    value={preference[id]}
                    onChange={({ target }) => onPreference(id, Number(target.value) as Preference)}
                  >
                    {PREFERENCES.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                )}
              </td>
              <td>
                {short} <span className="block font-mono text-xs text-ink-muted sm:inline">{address}</span>
              </td>
              <td className="tabular-nums">{receivedBy(route, id)}</td>
              <td>
                <button
                  type="button"
                  aria-label={t(up[id] ? "turnOff" : "turnOn", { host: short })}
                  aria-disabled={disabled}
                  className={`border-2 px-2 text-xs leading-5 font-semibold ${up[id] ? "border-ink" : "border-danger bg-danger text-night"}`}
                  onClick={() => onToggle(id)}
                >
                  {t(up[id] ? "up" : "down")}
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
