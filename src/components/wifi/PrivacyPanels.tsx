import { PROTECTIONS, TRAFFIC, TWIN_SITES, type ProtectionId, type TwinSiteId } from "@/constants/wifi"
import type { TwinOutcome } from "@/engines/wifi/wiretap"
import type { Choice } from "@/hooks/useTwin"

export function ProtectionSelect({ value, onChange }: { value: ProtectionId, onChange: (id: ProtectionId) => void }) {
  return (
    <label className="control">
      Rede
      <select value={value} onChange={({ target }) => onChange(target.value as ProtectionId)}>
        {PROTECTIONS.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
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
  const rows = TRAFFIC.flatMap(({ name, inside }, i) => {
    const text = read?.[i] ?? null
    const row = { name, value: text ?? (read ? "cifrado" : "–"), exposed: text !== null }
    return inside === null ? [row] : [row, { name: "Senha nesse site", value: read ? "cifrada pelo HTTPS" : "–", exposed: false }]
  })
  return <Rows title="O que Eva lê" rows={rows} />
}

type TwinTableProps = { site: TwinSiteId, visit: { outcome: TwinOutcome, choice: Choice } | null }

export function TwinTable({ site, visit }: TwinTableProps) {
  const { host, secret } = TWIN_SITES.find(({ id }) => id === site) ?? TWIN_SITES[0]
  const joined = visit !== null && visit.outcome !== "refused"
  const leaked = visit?.outcome === "read" || visit?.choice === "onward"
  return (
    <Rows
      title="O que Eva ficou sabendo"
      rows={[
        { name: "Você entrou na rede dela", value: visit ? (joined ? "sim" : "não") : "–", exposed: joined },
        { name: "Site que você abriu", value: joined ? host : visit ? "nada" : "–", exposed: joined },
        { name: "Senha desse site", value: leaked ? secret : visit ? "nada" : "–", exposed: leaked },
      ]}
    />
  )
}
