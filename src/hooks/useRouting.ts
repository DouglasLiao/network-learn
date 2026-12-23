import { useMemo, useState } from "react"

import { DESTINATION, HOST, INITIAL_LINKS, ROUTERS, SERVER, SOURCE, type RouterId } from "@/constants/routing"
import { dijkstra, nextHopsTo, routeBetween, type Link, type NextHops } from "@/engines/routing/dijkstra"
import { TrafficSimulation } from "@/engines/routing/traffic"

import { useAnimationLoop } from "./useAnimationLoop"

/** Table lookup for the whole path, including the cables that attach both end hosts. */
const lookupIn = (nextHops: NextHops<RouterId>) => (at: string) => {
  if (at === HOST) return SOURCE
  if (at === DESTINATION) return SERVER
  return nextHops[at as RouterId]
}

type RoutingOptions = {
  playing: boolean
  /** Seconds to cross a link. Comes from the scene, which knows how far apart the routers are. Must be stable. */
  travelTime: (from: string, to: string) => number
}

/** The network of the routing lesson: its links, the tables computed from them and the traffic that follows them. */
export function useRouting({ playing, travelTime }: RoutingOptions) {
  const createTraffic = (nextHops: NextHops<RouterId>) =>
    new TrafficSimulation({ source: HOST, destination: SERVER, nextHop: lookupIn(nextHops), travelTime })

  const [links, setLinks] = useState(INITIAL_LINKS)
  const { steps, nextHops, route } = useMemo(() => {
    const nextHops = nextHopsTo(ROUTERS, links, DESTINATION)
    return { steps: dijkstra(ROUTERS, links, SOURCE), nextHops, route: routeBetween(nextHops, SOURCE, DESTINATION) }
  }, [links])

  const [traffic, setTraffic] = useState(() => createTraffic(nextHops))
  const [counts, setCounts] = useState({ delivered: 0, lost: 0, lastTrail: traffic.lastTrail })

  useAnimationLoop(
    playing,
    (elapsed) => traffic.advance(elapsed),
    () => {
      const { delivered, lost, lastTrail } = traffic
      setCounts((current) =>
        current.delivered === delivered && current.lost === lost ? current : { delivered, lost, lastTrail },
      )
    },
  )

  const updateLink = (id: string, change: Partial<Pick<Link, "cost" | "up">>) => {
    const next = links.map((link) => (link.id === id ? { ...link, ...change } : link))
    traffic.updateTables(lookupIn(nextHopsTo(ROUTERS, next, DESTINATION)))
    const link = next.find((candidate) => candidate.id === id)
    if (link && !link.up) traffic.cut(link.a, link.b)
    setLinks(next)
  }

  const reset = () => {
    const fresh = createTraffic(nextHopsTo(ROUTERS, INITIAL_LINKS, DESTINATION))
    setLinks(INITIAL_LINKS)
    setTraffic(fresh)
    setCounts({ delivered: 0, lost: 0, lastTrail: [] })
  }

  return { links, steps, nextHops, route, traffic, counts, updateLink, reset }
}
