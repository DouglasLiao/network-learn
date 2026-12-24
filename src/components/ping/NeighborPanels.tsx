import { useTranslations } from "next-intl"

import {
  ARP_LIFETIME,
  LAN_HOSTS,
  NEIGHBOR_LOG_ROWS,
  NEIGHBOR_ROWS,
  NEIGHBOR_TARGETS,
  type LanHost,
} from "@/constants/ping"
import { knownNeighbors, type Frame, type LanPing, type LanState, type MacAddress } from "@/engines/ping/neighbors"
import { useDecimal } from "@/hooks/useDecimal"

const ownerOf = (address: string) =>
  (Object.keys(LAN_HOSTS) as LanHost[]).find((id) => LAN_HOSTS[id].address === address) ?? "you"

/** What the computer remembers, and what ping printed. Empty rows keep the panel from changing size. */
export function NeighborTable({ state }: { state: LanState }) {
  const t = useTranslations("ping-neighbor.lab")
  const shared = useTranslations("ping-shared.lab")
  const decimal = useDecimal()
  const neighbors = knownNeighbors(state)
  const pings = state.pings.slice(-NEIGHBOR_LOG_ROWS)

  /** Line of the log, in the words that ping uses. */
  const print = ({ target, result, time }: LanPing) => {
    if (result === "unreachable") return t("log.unreachable", { address: LAN_HOSTS.you.address })
    if (result === "silence" || time === null) return shared("timedOut")
    return t("log.answered", { address: NEIGHBOR_TARGETS[target], time: decimal(time) })
  }

  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">{t("arpTable.title")}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-ink-soft">
            {(["owner", "ip", "mac", "expires"] as const).map((column) => (
              <th key={column} scope="col" className="font-normal last:text-right">
                {t(`arpTable.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: NEIGHBOR_ROWS }, (_, i) => {
            const neighbor = neighbors[i]
            return (
              <tr key={i} className="h-6 border-t border-ink/15">
                <td>{neighbor && t(`places.${ownerOf(neighbor.address)}`)}</td>
                <td className="font-mono text-xs">{neighbor?.address}</td>
                <td className="font-mono text-xs">{neighbor?.mac}</td>
                <td className="text-right tabular-nums">
                  {neighbor && `${ARP_LIFETIME - (state.now - neighbor.learned)} s`}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <h2 className="mt-3 mb-1 font-display text-lg font-semibold">{t("log.title")}</h2>
      <ol className="h-20 bg-night p-2 font-mono text-xs leading-4">
        {pings.length === 0 && <li className="text-ink-muted">{t("log.empty")}</li>}
        {pings.map((ping, i) => (
          <li key={state.pings.length - pings.length + i}>{print(ping)}</li>
        ))}
      </ol>
    </>
  )
}

/** The frame that is on the wire, or the latest one. */
export function FrameFields({ frame }: { frame: Frame | undefined }) {
  const t = useTranslations("ping-neighbor.lab.frame")
  const nameOf = (mac: MacAddress) => (mac === "next-router" || mac === "home-router" ? t(`macs.${mac}`) : mac)
  // In the order that they go on the wire.
  const fields = frame && [
    ["to", nameOf(frame.to)],
    ["from", nameOf(frame.from)],
    ["type", frame.type === "ARP" ? "0x0806, ARP" : "0x0800, IPv4"],
    ["inside", t(`contents.${frame.content.id}`, { ...frame.content })],
  ] as const

  return (
    <dl aria-label={t("label")} className="grid min-h-20 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3 text-sm">
      {fields ? (
        fields.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-ink-soft">{t(name)}</dt>
            <dd className="font-mono text-xs leading-5">{value}</dd>
          </div>
        ))
      ) : (
        <div className="contents">
          <dt className="text-ink-soft">{t("label")}</dt>
          <dd>{t("none")}</dd>
        </div>
      )}
    </dl>
  )
}
