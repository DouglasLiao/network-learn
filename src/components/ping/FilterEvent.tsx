import { useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import { FLOOD, HEAVY_PAGE, ICMP_LIMIT } from "@/constants/ping"
import { isBalanced, type FilterState, type FilterStep } from "@/engines/ping/filter"

/** Which text sums up the latest test, under the rules that it ran with. */
function outcomeOf({ latest, policy, reports }: FilterState) {
  const { sweep, flood, page, route } = reports
  if (isBalanced(reports) && latest !== "flood") return "balanced"
  if (latest === "sweep" && sweep) {
    if (sweep.found === 0) return "hidden"
    return policy.request === "limit" ? "foundSome" : "foundAll"
  }
  if (latest === "flood" && flood) {
    if (flood.passed === 0) return "floodBlocked"
    return flood.passed < FLOOD.requests ? "floodLimited" : "flooded"
  }
  if (latest === "page" && page) return page.delivered ? "delivered" : "stuck"
  if (latest === "route" && route) return route.hops.includes(null) ? "asterisks" : "wholeRoute"
  return "ready"
}

/** The step in progress, or what the latest test showed. */
export default function FilterEvent({ current, state }: { current: FilterStep | undefined, state: FilterState }) {
  const t = useTranslations("ping-filter.lab")

  if (current) {
    const { title, detail, values } = current
    return <EventText name={t(`titles.${title}`, values)} detail={t(`details.${detail}`, values)} />
  }
  const { sweep, flood, page } = state.reports
  const outcome = outcomeOf(state)
  const values = {
    ...ICMP_LIMIT,
    packet: HEAVY_PAGE.packet,
    found: sweep?.found ?? 0,
    passed: flood?.passed ?? 0,
    size: page?.size ?? 0,
  }
  return <EventText name={t(`outcomes.${outcome}.title`, values)} detail={t(`outcomes.${outcome}.detail`, values)} />
}
