import { HOSTS, STATUS_TEXT } from "@/constants/link"
import { addressOf, portOf } from "@/engines/link/lesson-frame"
import type { MediumState } from "@/engines/link/shared-medium"
import type { LanState } from "@/engines/link/switched-lan"

const itemStyle = (active: boolean) =>
  `border-2 px-2 py-1 text-sm ${active ? "border-packet" : "border-ink/25 text-ink-soft"}`

/** What the switch learned about each of its ports. */
export function PortList({ table }: Pick<LanState, "table">) {
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {HOSTS.map((id) => (
        <li key={id} className={itemStyle(id in table)}>
          {`Porta ${portOf(id)}`}
          <span className="block font-mono text-xs">{id in table ? addressOf(id) : "desconhecido"}</span>
        </li>
      ))}
    </ul>
  )
}

/** What each computer on the shared cable is doing. */
export function StationList({ stations }: Pick<MediumState, "stations">) {
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {HOSTS.map((id) => {
        const { status, queued, attempts } = stations[id]
        return (
          <li key={id} className={itemStyle(queued > 0)}>
            {`${id}: ${STATUS_TEXT[status]}`}
            <span className="block text-xs">
              {`${queued} na fila, ${attempts} ${attempts === 1 ? "colisão" : "colisões"}`}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
