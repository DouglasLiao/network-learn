import { useTranslations } from "next-intl"

import { PROTECTIONS, TRAFFIC, TWIN_SITES, type ProtectionId, type TwinSiteId } from "@/constants/wifi"
import type { TwinOutcome } from "@/engines/wifi/wiretap"
import type { Choice } from "@/hooks/useTwin"

export function ProtectionSelect({ value, onChange }: { value: ProtectionId, onChange: (id: ProtectionId) => void }) {
  const t = useTranslations("wifi-privacy.lab")
  return (
    <label className="control">
      {t("network")}
      <select value={value} onChange={({ target }) => onChange(target.value as ProtectionId)}>
        {PROTECTIONS.map((id) => (
          <option key={id} value={id}>
            {t(`protections.${id}`)}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Check({ label, checked, onChange }: { label: string, checked: boolean, onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="size-4 accent-packet"
        checked={checked}
        onChange={({ target }) => onChange(target.checked)}
      />
      {label}
    </label>
  )
}

function Rows({ title, rows }: { title: string, rows: readonly { name: string, value: string, exposed: boolean }[] }) {
  return (
    <table className="w-full text-sm">
      <caption className="mb-1 text-left font-display text-lg font-semibold">{title}</caption>
      <tbody>
        {rows.map(({ name, value, exposed }) => (
          <tr key={name} className="border-t border-ink/15">
            <th scope="row" className="py-1 pr-3 text-left font-normal text-ink-soft">
              {name}
            </th>
            <td className={`text-right font-mono text-xs ${exposed ? "text-danger-soft" : "text-ink-muted"}`}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The recording, frame by frame, as Eva sees it. The site with HTTPS keeps its own secret, whatever the network. */
export function RecordingTable({ read }: { read: readonly (string | null)[] | null }) {
  const t = useTranslations("wifi-privacy.lab")
  const rows = TRAFFIC.flatMap((id, i) => {
    const text = read?.[i] ?? null
    const row = { name: t(`messages.${id}`), value: text ?? (read ? t("tape.encrypted") : "–"), exposed: text !== null }
    const password = { name: t("tape.password"), value: read ? t("tape.byHttps") : "–", exposed: false }
    return id === "https" ? [row, password] : [row]
  })
  return <Rows title={t("tape.caption")} rows={rows} />
}

type TwinTableProps = { site: TwinSiteId, visit: { outcome: TwinOutcome, choice: Choice } | null }

export function TwinTable({ site, visit }: TwinTableProps) {
  const t = useTranslations("wifi-privacy.lab")
  const { host } = TWIN_SITES.find(({ id }) => id === site) ?? TWIN_SITES[0]
  const joined = visit !== null && visit.outcome !== "refused"
  const leaked = visit?.outcome === "read" || visit?.choice === "onward"
  const unknown = visit ? t("twin.nothing") : "–"
  return (
    <Rows
      title={t("twin.caption")}
      rows={[
        { name: t("twin.joined"), value: visit ? t(joined ? "twin.yes" : "twin.no") : "–", exposed: joined },
        { name: t("twin.site"), value: joined ? host : unknown, exposed: joined },
        { name: t("twin.password"), value: leaked ? t(`secrets.${site}`) : unknown, exposed: leaked },
      ]}
    />
  )
}
