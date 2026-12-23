import { DELAY_LIMITS } from "@/constants/voice"
import type { Rating, summarize, VoiceSettings } from "@/engines/voice/playout"

export const RATINGS: Record<Rating, string> = { good: "Boa", bearable: "Aceitável", bad: "Ruim" }

/** What a finished run teaches. */
export function describeRun({ mode }: VoiceSettings, { delay, rating, count }: ReturnType<typeof summarize>) {
  const [late, lost] = [count("late"), count("lost")]
  if (rating === "good") {
    return {
      title: "Boa conversa",
      detail:
        late + lost === 0
          ? "Toda a fala foi ouvida, e a demora não se nota."
          : "Uma falha ou outra de 20 ms quase não se nota, e a demora também não.",
    }
  }
  if (delay > DELAY_LIMITS.good && late <= lost) {
    return {
      title: "A espera pesa na conversa",
      detail: `São ${delay} ms da boca ao ouvido. Acima de ${DELAY_LIMITS.good}, um começa a interromper o outro.`,
    }
  }
  if (mode === "resend") {
    return {
      title: "Nada se perdeu, mas chegou tarde",
      detail: "Enquanto o pacote perdido é reenviado, os seguintes ficam presos atrás dele, mesmo já tendo chegado.",
    }
  }
  return late > lost
    ? { title: "Chegaram depois da hora", detail: "A maior parte das falhas é de pacotes atrasados. Aumente a espera." }
    : {
        title: "Faltam pedaços da fala",
        detail:
          mode === "copy"
            ? "A cópia não salva quem perde também o pacote seguinte, nem chega sem um pouco de espera."
            : "Esperar mais não traz de volta o que se perdeu. Tente o modo com cópia.",
      }
}
