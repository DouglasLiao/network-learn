import { CARRIERS, STACK_RATIOS, STACK_SIZE, type Carrier } from "@/constants/vpn"
import type { Run, RunRecord, StackSettings } from "@/engines/vpn/stacked"

export const formatTime = (seconds: number) =>
  `${seconds.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`

export const carrierName = (id: Carrier) => CARRIERS.find((carrier) => carrier.id === id)?.label ?? ""

const share = (count: number) => Math.round((count / STACK_SIZE) * 100)

/** What a run in progress shows. */
export const WATCHING: Record<Carrier, { title: string, detail: string }> = {
  udp: {
    title: "Cada download cuida do seu",
    detail: "O túnel não reenvia nada. Quando uma parte se perde, só o download dela freia e a manda de novo.",
  },
  tcp: {
    title: "Tudo numa fila só",
    detail: "O túnel também é TCP. Ele reenvia o que se perde e segura o que vem atrás, de todos os downloads.",
  },
}

/** What a finished run teaches, against the same network with the other tunnel, if it was tried. */
export function describeRun({ carrier, loss, downloads }: StackSettings, { total, repeated }: Run, twin: RunRecord | undefined) {
  if (!twin) {
    return carrier === "udp"
      ? { title: `Pronto em ${formatTime(total)}`, detail: "Guarde esse tempo. Agora baixe o mesmo com o túnel sobre TCP." }
      : {
          title: `Pronto em ${formatTime(total)}`,
          detail: `${share(repeated)}% dos arquivos passou duas vezes pelo túnel. Compare com o túnel sobre UDP.`,
        }
  }
  const [udp, tcp] = carrier === "udp" ? [total, twin.run.total] : [twin.run.total, total]
  const ratio = tcp / udp
  if (ratio >= STACK_RATIOS.collapse) {
    return {
      title: `Sobre TCP, ${ratio.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} vezes mais lento`,
      detail: "Cada perda freia o túnel, e com ele todos os downloads. Cansados de esperar, eles reenviam o que já estava na fila.",
    }
  }
  if (ratio <= STACK_RATIOS.tie) {
    return loss === 0
      ? { title: "Quase um empate", detail: "Sem perdas, ninguém reenvia nada, e tanto faz o que leva o túnel." }
      : downloads === "1"
        ? { title: "Quase um empate", detail: "Com um download só, freia um TCP ou freia o outro. Tente com quatro." }
        : { title: "Quase um empate", detail: "Desta vez o túnel de fora não atrapalhou." }
  }
  return {
    title: "Sobre TCP, já ficou para trás",
    detail: "O túnel freou todos os downloads a cada perda. Aumente a perda e a distância cresce.",
  }
}
