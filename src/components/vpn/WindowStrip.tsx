import { REPLAY_WINDOW, STRIP_LENGTH } from "@/constants/vpn"
import { highestOf, type GatewayState } from "@/engines/vpn/gateway"

/** Numbers as the gateway sees them: the ones that came, the ones still accepted and the ones too old. */
export default function WindowStrip({ state }: { state: GatewayState }) {
  const highest = highestOf(state)
  const last = Math.max(STRIP_LENGTH, highest + 1)
  const oldest = highest - REPLAY_WINDOW + 1
  const numbers = Array.from({ length: STRIP_LENGTH }, (_, i) => last - STRIP_LENGTH + 1 + i)

  if (state.protection === "none") {
    return <p className="min-h-14 text-sm text-ink-soft">Só com túnel, os pacotes não têm número, e o gateway aceita qualquer um.</p>
  }
  return (
    <div className="min-h-14">
      <ol aria-label="Números recebidos pelo gateway" className="flex gap-0.5">
        {numbers.map((number) => {
          const arrived = state.accepted.includes(number)
          const inside = highest > 0 && number >= oldest && number <= highest
          return (
            <li
              key={number}
              className={`flex-1 border-2 py-0.5 text-center text-xs tabular-nums ${
                inside ? "border-packet" : "border-ink/20"
              } ${arrived ? "bg-layer-network text-night" : "text-ink-soft"}`}
            >
              {number}
              <span className="sr-only">
                {arrived ? ", recebido" : number < oldest ? ", velho demais" : ", não recebido"}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-1.5 text-xs text-ink-soft">
        Cheio: recebido. Borda amarela: a janela, com os últimos {REPLAY_WINDOW} números. Atrás dela, nada mais entra.
      </p>
    </div>
  )
}
