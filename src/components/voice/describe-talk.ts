import { HIDDEN_LIMIT, PACKET_TIME, TALK_GOALS } from "@/constants/voice"
import type { Talk, TalkSettings } from "@/engines/voice/talk"

/** Percent of late pieces from which being late is what matters most. */
const MANY_LATE = 10

/** What a finished call teaches. */
export function describeTalk({ waitMode, margin, weather, conceal }: TalkSettings, { share, delay }: Talk) {
  const slow = delay > TALK_GOALS.delay
  const average = `${Math.round(delay)} ms`
  if (share.late >= MANY_LATE) {
    if (waitMode === "fixed") {
      return {
        title: "A espera não acompanhou a rede",
        detail: "Ela não cobre o pior momento da rede, e quase tudo ali chegou depois da hora.",
      }
    }
    return margin < 3
      ? { title: "Margem de menos", detail: "Esperar só a média corta todos os que demoram mais que ela. A margem existe para eles." }
      : { title: "Ela reagiu tarde", detail: "A espera só muda entre frases. Com memória longa, a média leva várias delas para subir." }
  }
  if (share.lost >= TALK_GOALS.exposed) {
    return conceal
      ? {
          title: "O disfarce tem limite",
          detail: `Repetir o som anterior engana o ouvido por até ${HIDDEN_LIMIT * PACKET_TIME} ms. Numa falta mais longa, some a sílaba inteira.`,
        }
      : { title: "Faltam pedaços da fala", detail: "O que se perdeu não chega, por maior que seja a espera. Dá para disfarçar os buracos." }
  }
  if (slow) {
    return waitMode === "fixed"
      ? { title: "Fala salva, conversa arrastada", detail: `A espera do pior momento é paga na ligação toda: ${average}, em média.` }
      : { title: "Espera demais, por tempo demais", detail: `Foram ${average}, em média. Margem grande ou memória longa mantêm a espera alta sem precisar.` }
  }
  if (waitMode === "adaptive" && weather !== "calm") {
    return {
      title: "Ela mudou junto com a rede",
      detail: `A maior parte da fala se salvou, com ${average} em média. Quem sofre é a primeira frase depois da piora.`,
    }
  }
  if (share.hidden > 0) {
    return { title: "As faltas ficaram disfarçadas", detail: "Cada buraco curto repetiu o som de antes. O pacote não voltou, mas quase ninguém nota." }
  }
  return { title: "Boa ligação", detail: `Quase tudo foi ouvido, com ${average} da boca ao ouvido.` }
}
