import { SENTENCES } from "@/constants/voice"
import type { TapSettings } from "@/engines/voice/wiretap"

/** What Eva can tell once the call is over. */
export function describeTap({ cipher, coding }: TapSettings, sentence: number, guessed: number | null) {
  if (cipher === "plain") {
    return {
      title: `Eva ouviu: “${SENTENCES[sentence].text}”`,
      detail: "Bastou copiar os pacotes e tocar o som deles, na ordem dos números. Ninguém percebeu.",
    }
  }
  if (guessed === null) {
    return coding === "variable"
      ? {
          title: "Eva só ouviu chiado, mas viu os tamanhos",
          detail: "Som forte dá pacote grande. Conte os morros na faixa dos tamanhos: cada um é uma sílaba. Qual foi a frase?",
        }
      : {
          title: "Eva só ouviu chiado",
          detail: "O som está cifrado, e todos os pacotes têm o mesmo tamanho. Resta chutar: qual foi a frase?",
        }
  }
  const answer = `A frase era “${SENTENCES[sentence].text}”`
  if (coding === "fixed") {
    return {
      title: guessed === sentence ? "Acertou, por sorte" : "Errou, e não havia como saber",
      detail: `${answer} Com tamanhos iguais, as três frases dão o mesmo desenho.`,
    }
  }
  return guessed === sentence
    ? { title: "Acertou sem quebrar a cifra", detail: `${answer} O ritmo da fala escapou pelo tamanho dos pacotes.` }
    : { title: "Errou desta vez", detail: `${answer} Compare o número de morros com o número de sílabas e escute outra.` }
}
