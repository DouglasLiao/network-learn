import { DISTANCES, FETCH_MODES, USE_LIMITS, type DistanceId, type FetchMode } from "@/constants/video"
import type { Fetching, FetchSettings } from "@/engines/video/fetching"

import { formatNumber } from "./describe-player"

export const distanceName = (id: DistanceId) => DISTANCES.find((distance) => distance.id === id)?.short ?? ""
export const modeName = (id: FetchMode) => FETCH_MODES.find((mode) => mode.id === id)?.label ?? ""
export const formatSeconds = (value: number) => `${formatNumber(value)} s`

/** What a finished download teaches. */
export function describeFetch({ mode, distance }: FetchSettings, { used, idle }: Fetching) {
  const empty = `A rede ficou ${formatSeconds(idle)} sem trazer vídeo nenhum`
  if (used < USE_LIMITS.waste) {
    return {
      title: "Mais espera do que vídeo",
      detail:
        mode === "fresh"
          ? `${empty}. Cada conexão nova custa idas e voltas, e ainda começa devagar.`
          : `${empty}. Cada pedido espera uma ida e volta.`,
    }
  }
  if (used < USE_LIMITS.good) {
    return {
      title: "Dá para aproveitar melhor",
      detail: `${empty}. ${mode === "fresh" ? "Tente manter a mesma conexão." : "Partes mais longas pedem menos vezes."}`,
    }
  }
  return {
    title: "Rede bem aproveitada",
    detail:
      distance === "near"
        ? "Com o servidor perto, cada ida e volta custa tão pouco que quase tudo funciona."
        : "Mesmo de longe, poucas esperas e uma conexão já aquecida mantêm a rede cheia.",
  }
}
