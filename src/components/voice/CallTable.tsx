import { CALLEE, CALLER_ADDRESS, PHONE_PLACES } from "@/constants/voice"
import type { CallState } from "@/engines/voice/call"

/** What the server knows and what the phones agreed on. */
export default function CallTable({ call: { place, phase, codec } }: { call: CallState }) {
  const address = place && PHONE_PLACES[place].address
  const talking = phase === "talking"
  const rows = [
    [CALLEE, address ?? "nenhum telefone"],
    ["Formato combinado", codec ?? "nenhum"],
    ["Caminho da voz", talking ? `${CALLER_ADDRESS} ↔ ${address}` : "nenhum"],
  ]

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">Estado da ligação</caption>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name} className="border-t border-ink/15">
            <th scope="row" className="py-0.5 pr-3 text-left font-normal text-ink-soft">
              {name}
            </th>
            <td className="text-right font-mono text-xs whitespace-nowrap">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
