import { HOST, INITIAL_LINKS, ROUND_INTERVAL, ROUTERS, SERVER, type RouterId } from "@/constants/routing"

import { dijkstra, followTables, nextHopsTo, record, type Link, type NextHops, type Step } from "./dijkstra"
import { emptyVector, exchangeVectors, sameVector, type Vector } from "./distance-vector"
import { TrafficSimulation } from "./traffic"

export type Algorithm = "link-state" | "distance-vector"

export type Ends = { source: RouterId, destination: RouterId }

type NetworkOptions = Ends & {
  algorithm: Algorithm
  /** Seconds to cross each link, given where the two hosts are attached. */
  travelTimeFor: (ends: Ends) => (from: string, to: string) => number
}

/** The network of the routing lesson: its links, the tables that an algorithm keeps and the traffic that follows them. */
export class RoutedNetwork {
  links: readonly Link<RouterId>[] = INITIAL_LINKS
  source: RouterId
  destination: RouterId
  algorithm: Algorithm
  traffic: TrafficSimulation
  /** Steps of Dijkstra's algorithm from the source. */
  steps: readonly Step<RouterId>[] = []
  /** Distance vectors since the last change. The first one is what each router notices by itself. */
  rounds: readonly Vector<RouterId>[] = []
  /** Whether the last exchange changed nothing. */
  converged = false
  nextHops!: NextHops<RouterId>

  private untilNextRound = ROUND_INTERVAL
  private changes = 0
  private readonly travelTimeFor: NetworkOptions["travelTimeFor"]

  constructor({ source, destination, algorithm, travelTimeFor }: NetworkOptions) {
    this.source = source
    this.destination = destination
    this.algorithm = algorithm
    this.travelTimeFor = travelTimeFor
    this.traffic = this.createTraffic()
    this.recompute()
  }

  get version() {
    return this.changes + this.traffic.changes
  }

  snapshot() {
    const { version, links, source, destination, algorithm, steps, rounds, converged, nextHops, traffic } = this
    const route = followTables(nextHops, source, destination)
    const { delivered, lost, expired, lastEvent, trace } = traffic
    return {
      version,
      links,
      source,
      destination,
      algorithm,
      steps,
      rounds,
      converged,
      nextHops,
      route,
      cost: route.outcome === "arrives" ? costOf(route.path, links) : Infinity,
      delivered,
      lost,
      expired,
      lastEvent,
      trace,
    }
  }

  advance(elapsed: number) {
    if (this.algorithm === "distance-vector" && !this.converged) {
      this.untilNextRound -= elapsed
      if (this.untilNextRound <= 0) this.exchange()
    }
    this.traffic.advance(elapsed)
  }

  /** Moves time to the moment when the oldest packet reaches the next node. */
  advancePacket() {
    this.advance(this.traffic.timeToNextNode())
  }

  /** One more exchange between neighbors. Does nothing once the vectors settled. */
  exchange() {
    if (this.algorithm !== "distance-vector" || this.converged) return
    const current = this.rounds[this.rounds.length - 1]
    const next = exchangeVectors(ROUTERS, this.links, this.destination, current)
    this.converged = sameVector(ROUTERS, current, next)
    if (!this.converged) this.applyVectors([...this.rounds, next])
    this.untilNextRound = ROUND_INTERVAL
    this.changes++
  }

  updateLink(id: string, change: Partial<Pick<Link, "cost" | "up">>) {
    this.links = this.links.map((link) => (link.id === id ? { ...link, ...change } : link))
    const link = this.links.find((candidate) => candidate.id === id)
    if (link && !link.up) this.traffic.cut(link.a, link.b)
    this.recompute(this.rounds.at(-1))
  }

  /** The routers forget what they knew and start over with the other algorithm. */
  chooseAlgorithm(algorithm: Algorithm) {
    this.algorithm = algorithm
    this.recompute()
  }

  /** Choosing for one end the router of the other makes them trade places. */
  moveEnds(change: Partial<Ends>) {
    const before = { source: this.source, destination: this.destination }
    const next = { ...before, ...change }
    if (next.source === next.destination) {
      if (change.source) next.destination = before.source
      else next.source = before.destination
    }
    this.source = next.source
    this.destination = next.destination
    // The version may only grow, so the changes of the old traffic have to be kept.
    this.changes += this.traffic.changes
    this.traffic = this.createTraffic()
    this.recompute()
  }

  private createTraffic() {
    const { source, destination } = this
    return new TrafficSimulation({
      source: HOST,
      destination: SERVER,
      travelTime: this.travelTimeFor({ source, destination }),
      isUp: (from, to) => this.links.every(({ a, b, up }) => up || !((a === from && b === to) || (b === from && a === to))),
      nextHop: (at) => {
        if (at === HOST) return source
        return at === destination ? SERVER : this.nextHops[at as RouterId]
      },
    })
  }

  /** Link state updates every table at once. Distance vectors only take the first step, from what was known. */
  private recompute(known: Vector<RouterId> = emptyVector(ROUTERS, this.destination)) {
    const { links, source, destination } = this
    this.changes++
    this.converged = false
    this.untilNextRound = ROUND_INTERVAL
    this.steps = dijkstra(ROUTERS, links, source)
    if (this.algorithm === "distance-vector") {
      this.applyVectors([exchangeVectors(ROUTERS, links, destination, known)])
    } else {
      this.rounds = []
      this.nextHops = nextHopsTo(ROUTERS, links, destination)
    }
  }

  private applyVectors(rounds: readonly Vector<RouterId>[]) {
    this.rounds = rounds
    const latest = rounds[rounds.length - 1]
    this.nextHops = record(ROUTERS, (id) => (id === this.destination ? id : latest[id].nextHop))
  }
}

export type NetworkSnapshot = Readonly<ReturnType<RoutedNetwork["snapshot"]>>

const costOf = (path: readonly RouterId[], links: readonly Link<RouterId>[]) =>
  path.slice(1).reduce((sum, to, i) => {
    const used = links.find(({ a, b }) => (a === to && b === path[i]) || (b === to && a === path[i]))
    return sum + (used?.cost ?? Infinity)
  }, 0)

/** Route between two routers before anything is changed. */
export const originalRoute = ({ source, destination }: Ends) =>
  followTables(nextHopsTo(ROUTERS, INITIAL_LINKS, destination), source, destination).path
