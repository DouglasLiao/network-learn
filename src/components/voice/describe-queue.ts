import { LINK_RATES, QUEUE_LIMITS } from "@/constants/voice"
import type { QueueSettings, QueueSummary } from "@/engines/voice/queue"

export const rateName = (wanted: QueueSettings["rate"]) => LINK_RATES.find(({ rate }) => rate === wanted)?.label ?? ""

/** What a finished run teaches. */
export function describeQueue({ discipline }: QueueSettings, { wait, variation, lost, download }: QueueSummary) {
  if (discipline === "single" && lost >= QUEUE_LIMITS.lost) {
    return {
      title: "A fila encheu, e a voz ficou de fora",
      detail: "Quem chega com a fila cheia é descartado, seja voz ou download. A fila curta espera menos, mas enche antes.",
    }
  }
  if (discipline === "halves" && lost >= QUEUE_LIMITS.lost) {
    return {
      title: "Metade foi pouco para tanta voz",
      detail: `As ligações pedem mais que a metade delas, e a fila da voz transborda. O download guardou ${Math.round(download)} kb/s.`,
    }
  }
  if (discipline === "priority" && lost >= QUEUE_LIMITS.lost) {
    return {
      title: "Nem a frente da fila cria espaço",
      detail: "As ligações, sozinhas, pedem mais do que o enlace leva ou do que a fila guarda. Prioridade só muda quem perde.",
    }
  }
  if (discipline === "single" && variation >= QUEUE_LIMITS.variation) {
    return {
      title: "A voz espera atrás do download",
      detail: "Antes dele, nenhum pacote esperava. Depois, cada um encontra uma fila de outro tamanho. Essa diferença é o jitter.",
    }
  }
  if (discipline !== "single" && wait > QUEUE_LIMITS.wait) {
    return {
      title: "Primeira da fila, e ainda espera",
      detail: "Um pacote que já começou a sair não é interrompido. No enlace lento, os 1500 bytes do download demoram a passar.",
    }
  }
  return {
    title: "A voz passa quase sem esperar",
    detail:
      discipline === "single"
        ? "Neste enlace, cada rajada do download escoa depressa, e a fila logo some."
        : "Ela espera, no máximo, o fim do pacote que já estava saindo e um pouco de outra voz.",
  }
}
