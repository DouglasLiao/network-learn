import { FRAME_COUNT, type FrameMode } from "@/constants/video"
import type { Frame } from "@/engines/video/frames"

export type FramesState = {
  mode: FrameMode
  clip: readonly Frame[]
  decoded: readonly number[]
  selected: number | null
  lost: number | null
  damaged: ReadonlySet<number>
  playing: boolean
}

const name = (index: number) => String(index + 1)
const join = (indexes: readonly number[]) => indexes.map(name).join(" e o ")

const CAUSES = {
  I: "É um I: tudo no grupo se apoia nele, até o próximo I.",
  P: "É um P: vão junto todos os quadros do grupo que dependem dele.",
  B: "É um B: ninguém depende dele. Numa rede ruim, ele é o primeiro que se pode perder.",
}

/** What the latest choice teaches. */
export function describeFrames({ mode, clip, decoded, selected, lost, damaged, playing }: FramesState) {
  if (mode === "damage") {
    if (lost === null) {
      return playing
        ? { title: "Passando o vídeo", detail: "Sem nada estragado, as 24 imagens saem inteiras." }
        : { title: "Escolha um quadro para estragar", detail: "Um clique estraga, outro conserta. Veja quantas imagens vão junto." }
    }
    const count = damaged.size
    return {
      title: `Sem o quadro ${name(lost)}, ${count === 1 ? "1 imagem ruim" : `${count} imagens ruins`}`,
      detail: CAUSES[clip[lost].kind],
    }
  }

  if (selected === null) {
    return { title: "Você é o decodificador", detail: "Clique nos quadros para abrir. Alguns só abrem depois de outros. Por onde começar?" }
  }
  const { kind, needs } = clip[selected]
  if (!decoded.includes(selected)) {
    const missing = needs.filter((need) => !decoded.includes(need))
    return {
      title: `O quadro ${name(selected)} ainda não abre`,
      detail: `Ele é um ${kind}, feito a partir de outros. Falta o ${join(missing)}.`,
    }
  }
  if (decoded.length === FRAME_COUNT) {
    return { title: "O segundo inteiro está pronto", detail: "Compare o número de cada quadro com a ordem em que você o abriu." }
  }
  // Pictures come out in the order of the screen, so an open one may have to wait.
  const waiting = clip.findIndex(({ index }) => index < selected && !decoded.includes(index))
  return {
    title: `Quadro ${name(selected)} aberto`,
    detail:
      waiting === -1
        ? "Pode ir para a tela: todos os anteriores já estão prontos."
        : `Para passar o vídeo desde o início, ele ainda espera o ${name(waiting)}. Para um pulo até aqui, já serve.`,
  }
}
