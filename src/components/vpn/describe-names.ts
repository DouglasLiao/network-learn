import { NAMES } from "@/constants/vpn"
import { resolverFor, type Clue, type NamesState, type Visit } from "@/engines/vpn/names"

const HOW: Record<Exclude<Clue, null>, string> = { question: "pela pergunta", connection: "pela conexão" }

/** What each side ended up knowing about the latest visit. */
export const whoKnows = (visit: Visit | null) =>
  (["cafe", "office", "public"] as const).map((id) => {
    const clue = visit?.[id]
    return {
      id,
      who: { cafe: "Café", office: "Empresa", public: "DNS público" }[id],
      knows: Boolean(clue),
      text: !visit ? "–" : clue ? `Sabe o nome, ${HOW[clue]}` : "Não ficou sabendo",
    }
  })

/** Where things stand between two visits. */
export function describeNames({ settings, latest }: NamesState) {
  if (!latest) {
    const asked = resolverFor(settings) === "office" ? "O DNS da empresa" : "O DNS do café"
    return {
      title: `Pronto para abrir ${settings.site}`,
      detail: `${asked} vai traduzir esse nome. Veja no pacote quem consegue lê-lo pelo caminho.`,
    }
  }
  const { site, answer, cafe, office, route } = latest
  if (answer === null) {
    return {
      title: "O nome não foi encontrado",
      detail: "Só o DNS da empresa conhece este nome. E o café ficou sabendo que você o procurou.",
    }
  }
  if (NAMES[site].office !== null) {
    return answer === NAMES[site].office
      ? { title: "Abriu o servidor interno", detail: "O DNS da empresa deu um endereço de dentro, e o café não viu nome nenhum." }
      : { title: "Abriu a versão pública", detail: "O DNS do café só conhece o endereço de fora. Quem pergunta à empresa recebe outro." }
  }
  if (cafe === "question") {
    return route === "all"
      ? { title: "O nome vazou", detail: "A página foi pelo túnel, mas a pergunta não. O café e a empresa sabem que site é." }
      : { title: "Abriu sem passar pela empresa", detail: "A empresa não soube. O café soube, como em qualquer visita sem VPN." }
  }
  return cafe === "connection"
    ? { title: "Escondeu só a pergunta", detail: "O café não leu a pergunta, mas viu a conexão abrir. E a empresa anotou um site que não é dela." }
    : { title: "O café não viu nome nenhum", detail: `A empresa viu tudo: ${office === "question" ? "traduziu o nome e levou" : "levou"} a página.` }
}

