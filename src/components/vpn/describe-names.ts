import { NAMES } from "@/constants/vpn"
import { resolverFor, type NamesState } from "@/engines/vpn/names"

/** Where things stand between two visits. The lesson has a text for each answer. */
export function describeNames({ settings, latest }: NamesState) {
  if (!latest) return resolverFor(settings) === "office" ? "readyOffice" : "readyCafe"
  const { site, answer, cafe, route } = latest
  if (answer === null) return "notFound"
  if (NAMES[site].office !== null) return answer === NAMES[site].office ? "internal" : "publicVersion"
  if (cafe === "question") return route === "all" ? "leaked" : "direct"
  return cafe === "connection" ? "halfHidden" : "hidden"
}
