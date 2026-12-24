import { LEVELS, SKIP_TIME } from "@/constants/video"
import type { PlayerSnapshot } from "@/hooks/usePlayer"

export const formatNumber = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })

/** What is going on with the player, for whoever watches. */
export function describePlayer({ phase, time, network, stalls, stored, parts, abandoned, discarded }: PlayerSnapshot) {
  if (time === 0) {
    return { title: "Pronto para assistir", detail: "São 40 partes de 4 s. Mude a rede e a qualidade durante o vídeo." }
  }
  if (phase === "ended") {
    return stalls === 0
      ? { title: "Fim, sem travar", detail: "O vídeo guardado cobriu cada oscilação da rede. Compare a altura das barras." }
      : {
          title: `Fim, com ${stalls} ${stalls === 1 ? "parada" : "paradas"}`,
          detail: "Quem assiste perdoa uma imagem pior antes de perdoar uma parada. Tente a qualidade automática.",
        }
  }
  const loading = parts.find(({ state }) => state === "loading")
  if (phase === "stalled") {
    // The network or the quality may have changed since the video stopped.
    const level = loading && LEVELS[loading.level]
    return level && level.rate > network
      ? { title: "Travou", detail: `${level.name} pede ${formatNumber(level.rate)} Mb/s, e a rede só dá ${formatNumber(network)}.` }
      : { title: "Travou", detail: "A reserva acabou. O vídeo volta quando a próxima parte chegar inteira." }
  }
  if (phase === "starting") {
    return discarded > 0
      ? { title: "Pulou, e recomeça a baixar", detail: `O que estava guardado para esses ${SKIP_TIME} s não serve mais.` }
      : { title: "Enchendo a reserva", detail: "O vídeo começa quando a primeira parte chega inteira." }
  }
  if (abandoned > 0 && stored < 8) {
    return { title: "Desistiu de uma parte pesada", detail: "Ela chegaria tarde. O tocador pediu a mesma parte em outra qualidade." }
  }
  return loading
    ? { title: `Baixando em ${LEVELS[loading.level].name}`, detail: `Há ${Math.round(stored)} s guardados para quando a rede piorar.` }
    : { title: "Reserva cheia", detail: "O tocador descansa e só pede a próxima parte quando houver lugar para ela." }
}
