import { ASSOCIATIONS } from "@/constants/vpn"
import { mismatchOf, type DoorState, type Ending, type Mismatch } from "@/engines/vpn/door"

const partnerOf = (spi: string) => ASSOCIATIONS.find((association) => association.spi === spi)?.partner ?? ""

const FORGED: Record<Mismatch, { blocked: string, intruder: string }> = {
  source: {
    blocked: "O túnel era legítimo, mas a origem de dentro não é dele. Alguém fingia ser outro.",
    intruder: "O servidor acha que falou com outra pessoa. A origem de dentro não era a combinada para este túnel.",
  },
  destination: {
    blocked: "O túnel era legítimo, mas não dava direito a esse destino.",
    intruder: "O pacote chegou a um servidor que ficava fora do combinado para este túnel.",
  },
}

const ENDINGS: Record<Exclude<Ending, "delivered">, { title: string, detail: string }> = {
  blocked: { title: "Bem barrado", detail: "" },
  intruder: { title: "Esse não podia entrar", detail: "" },
  unknown: { title: "Bem barrado", detail: "Nenhum acordo tem esse SPI. Sem ele não há chave, e o gateway nem tenta abrir." },
  wasted: { title: "Esse pacote era bom", detail: "O acordo existe e permitia. Quem enviou vai ter de mandar outro." },
}

/** What the reader has to decide, or what came of the decision. */
export function describeDoor({ packet, opened, tried, ending, passed }: DoorState) {
  if (ending === "delivered") {
    return passed === "http"
      ? { title: "Entregue, e lido no caminho", detail: "A VPN acabou na porta. O colega da rede interna leu o pedido inteiro." }
      : { title: "Entregue, e fechado até o fim", detail: "O HTTPS vai do navegador ao servidor. O colega só viu entre quem era a conversa." }
  }
  if (ending) {
    const mismatch = opened && mismatchOf(packet, opened)
    const { title, detail } = ENDINGS[ending]
    return { title, detail: mismatch && (ending === "blocked" || ending === "intruder") ? FORGED[mismatch][ending] : detail }
  }
  if (opened) {
    return {
      title: "Aberto. Pode entrar?",
      detail: "Número novo e integridade certa. Falta ver se os endereços de dentro cabem no acordo.",
    }
  }
  const last = tried.at(-1)
  return last
    ? { title: "Essa chave não serve", detail: `Com a chave de ${partnerOf(last)}, a conta de integridade não bate. Compare o SPI.` }
    : { title: "Chegou um embrulho", detail: "O SPI diz qual acordo usar. Ache a linha com o mesmo número." }
}
