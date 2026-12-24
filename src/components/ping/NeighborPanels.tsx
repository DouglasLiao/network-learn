import { ARP_LIFETIME, LAN_HOSTS, LAN_PLACES, NEIGHBOR_LOG_ROWS, NEIGHBOR_ROWS, type LanHost } from "@/constants/ping"
import { knownNeighbors, type Frame, type LanState } from "@/engines/ping/neighbors"

import { frameFields, printPing } from "./describe-neighbors"

const nameOf = (address: string) =>
  LAN_PLACES[(Object.keys(LAN_HOSTS) as LanHost[]).find((id) => LAN_HOSTS[id].address === address) ?? "you"]

/** What the computer remembers, and what ping printed. Empty rows keep the panel from changing size. */
export function NeighborTable({ state }: { state: LanState }) {
  const neighbors = knownNeighbors(state)
  const pings = state.pings.slice(-NEIGHBOR_LOG_ROWS)

  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">Tabela ARP</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-ink-soft">
            {["De quem", "IP", "MAC", "Vale"].map((name) => (
              <th key={name} scope="col" className="font-normal last:text-right">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: NEIGHBOR_ROWS }, (_, i) => {
            const neighbor = neighbors[i]
            return (
              <tr key={i} className="h-6 border-t border-ink/15">
                <td>{neighbor && nameOf(neighbor.address)}</td>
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
      <h2 className="mt-3 mb-1 font-display text-lg font-semibold">O que o ping disse</h2>
      <ol className="h-20 bg-night p-2 font-mono text-xs leading-4">
        {pings.length === 0 && <li className="text-ink-muted">Nada enviado ainda.</li>}
        {pings.map((ping, i) => (
          <li key={state.pings.length - pings.length + i}>{printPing(ping)}</li>
        ))}
      </ol>
    </>
  )
}

/** The frame that is on the wire, or the latest one. */
export function FrameFields({ frame }: { frame: Frame | undefined }) {
  return (
    <dl aria-label="Quadro" className="grid min-h-20 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3 text-sm">
      {frame ? (
        frameFields(frame).map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-ink-soft">{name}</dt>
            <dd className="font-mono text-xs leading-5">{value}</dd>
          </div>
        ))
      ) : (
        <div className="contents">
          <dt className="text-ink-soft">Quadro</dt>
          <dd>nenhum enviado ainda</dd>
        </div>
      )}
    </dl>
  )
}
