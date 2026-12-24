import { COPY_SERVERS, FILMS, type FilmId, type PlaceId } from "@/constants/video"
import type { CopyRequest, Delivery, StepKind } from "@/engines/video/copies"

export const filmName = (id: FilmId) => FILMS.find((film) => film.id === id)?.name ?? ""
export const placeName = (id: PlaceId) => COPY_SERVERS.find((server) => server.id === id)?.label ?? "Origem"
export const formatMilliseconds = (value: number) => `${Math.round(value)} ms`

const FROM: Record<PlaceId, string> = {
  city: "da sua cidade",
  other: "da outra cidade",
  abroad: "do outro país",
  origin: "de origem",
}
const HEALTH_WORDS = { full: "lotado", down: "fora do ar" }

/** What each kind of step is for. */
export const STEP_TEXTS: Record<StepKind, { title: string, detail: string }> = {
  name: { title: "Perguntando o endereço", detail: "O resolvedor pergunta ao DNS da CDN, que escolhe um servidor e responde." },
  open: { title: "Abrindo a conexão", detail: "Uma ida e volta para o TCP e outra para o TLS, com o servidor escolhido." },
  ask: { title: "Pedindo o filme", detail: "Se o servidor não tem o filme, ele mesmo pede à origem." },
  film: { title: "O filme começa a chegar", detail: "No caminho de volta, o servidor guarda uma cópia do que não tinha." },
}

/** What a finished request teaches. */
export function describeDelivery({ film, server, detour, hit, again, evicted }: Delivery, health: CopyRequest["health"]) {
  if (server === "origin") {
    return { title: "Direto da origem", detail: "Nenhum servidor de cópias podia atender. O filme veio de longe, e nada ficou guardado." }
  }
  const title = `Veio do servidor ${FROM[server]}`
  if (detour) {
    return { title, detail: "A CDN só viu o endereço do resolvedor, em outro país. Escolheu o servidor mais perto dele, não de você." }
  }
  if (health.city !== "ready") {
    return { title, detail: `O da sua cidade está ${HEALTH_WORDS[health.city]}. O DNS respondeu com o seguinte mais próximo.` }
  }
  if (hit) return { title, detail: `${filmName(film)} já estava lá. A origem nem ficou sabendo.` }
  const place = evicted ? ` Para caber, saiu ${filmName(evicted)}, o visto há mais tempo.` : " Agora há uma cópia para o próximo."
  return { title, detail: `${again ? "O filme já tinha sido descartado, e voltou" : "O filme não estava lá, e veio"} da origem.${place}` }
}
