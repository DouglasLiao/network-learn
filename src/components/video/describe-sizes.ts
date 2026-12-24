import { SIZE_COUNT, type FilmId, type PaddingBlock } from "@/constants/video"

import { filmName } from "./describe-copies"

export type SizesState = {
  phase: "ready" | "watching" | "ended" | "guessed"
  block: PaddingBlock
  seen: number
  suspects: number
  /** Film being compared, and the first part that it cannot explain, or -1. */
  candidate: FilmId
  mismatch: number
  guess: FilmId | null
  answer: FilmId | null
}

/** What the observer can say so far. */
export function describeSizes({ phase, block, seen, suspects, candidate, mismatch, guess, answer }: SizesState) {
  if (phase === "ready") {
    return {
      title: "Você é quem está no caminho",
      detail: "Alguém vai assistir a um dos quatro filmes, cifrado. Você só vê o tamanho de cada parte. Qual é o filme?",
    }
  }
  if (phase === "guessed" && answer) {
    if (guess !== answer) {
      return { title: `Errou: era ${filmName(answer)}`, detail: "Antes de acusar, procure um filme que bata com todas as partes vistas." }
    }
    if (suspects > 1) {
      return { title: "Acertou, mas foi sorte", detail: `Com ${countParts(seen)}, ${suspects} filmes ainda eram possíveis.` }
    }
    return {
      title: `Reconhecido: ${filmName(answer)}`,
      detail:
        block === 0
          ? `Bastaram ${countParts(seen)}. Nada foi decifrado, e mesmo assim o segredo vazou.`
          : `O enchimento só atrasou: com ${countParts(seen)}, nenhum outro filme servia.`,
    }
  }
  if (phase === "ended" && suspects > 1) {
    return { title: "Dúvida até o fim", detail: `Os ${suspects} filmes explicam tudo o que passou. Agora, só no chute.` }
  }
  if (seen === 0) return { title: "Esperando a primeira parte", detail: "Escolha um filme do catálogo para comparar." }
  return mismatch === -1
    ? { title: `${filmName(candidate)} ainda serve`, detail: `Bate com ${countParts(seen)}. Confira se só ele bate.` }
    : { title: `${filmName(candidate)} não é`, detail: `A parte ${mismatch + 1} tem outro tamanho. Compare com outro filme.` }
}

const countParts = (count: number) => (count === SIZE_COUNT ? "todas as partes" : count === 1 ? "1 parte" : `${count} partes`)
