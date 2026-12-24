import { HELPER, type Talker } from "@/constants/voice"
import type { PathState } from "@/engines/voice/traversal"

const nameOf = (address: string) => (address === HELPER ? "Servidor" : address)

/** Ports that each router lent, and who may answer by them. */
export default function DoorTable({ state: { doors, told, network } }: { state: PathState }) {
  const sides: { who: Talker, title: string }[] = [
    { who: "ana", title: "Seu roteador" },
    { who: "beto", title: "Roteador do Beto" },
  ]
  return (
    <div className="min-h-60 space-y-3 text-sm">
      {sides.map(({ who, title }) => (
        <section key={who}>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <p className="text-xs text-ink-soft">
            {told ? "No convite: " : "Convite ainda não enviado"}
            {told && <code className="font-mono text-ink">{told[who]}</code>}
          </p>
          <table className="mt-1 w-full">
            <thead>
              <tr className="text-left text-xs text-ink-soft">
                <th scope="col" className="font-normal">
                  Porta aberta
                </th>
                <th scope="col" className="text-right font-normal">
                  Quem pode entrar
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
                        {nameOf(guest)}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
              {doors[who].length === 0 && (
                <tr className="border-t border-ink/15 text-ink-muted">
                  <td className="py-1" colSpan={2}>
                    {who === "beto" && network === "public" ? "Sem barreira: qualquer um entra" : "Nenhuma"}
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
