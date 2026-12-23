import { DROP_VISIBLE_FOR, EPHEMERAL_PORT, FLOW_SEQUENCE, LAUNCH_INTERVAL, LEG_TIME } from "@/constants/security"

import { ConnectionTable, decide, isInside, type Decision, type HostId, type Packet, type Rule } from "./policy"

export type NodeId = HostId | "router" | "firewall"
export type FlowId = "login" | "brute-force" | "admin" | "database" | "browsing" | "forged-reply" | "reply"

type Flow = { packet: Packet, wanted: boolean }

/** Everything that tries to cross the firewall. Only the login depends on the site's settings. */
const createFlows = (webPort: 80 | 443): Record<FlowId, Flow> => ({
  login: {
    packet: { source: "visitor", destination: "server", sourcePort: EPHEMERAL_PORT, destinationPort: webPort },
    wanted: true,
  },
  "brute-force": {
    packet: { source: "attacker", destination: "server", sourcePort: EPHEMERAL_PORT, destinationPort: 22 },
    wanted: false,
  },
  admin: {
    packet: { source: "admin", destination: "server", sourcePort: EPHEMERAL_PORT, destinationPort: 22 },
    wanted: true,
  },
  database: {
    packet: { source: "attacker", destination: "server", sourcePort: EPHEMERAL_PORT, destinationPort: 5432 },
    wanted: false,
  },
  browsing: {
    packet: { source: "employee", destination: "site", sourcePort: EPHEMERAL_PORT, destinationPort: 443 },
    wanted: true,
  },
  "forged-reply": {
    packet: { source: "attacker", destination: "employee", sourcePort: 443, destinationPort: EPHEMERAL_PORT },
    wanted: false,
  },
  /** Sent only when the browsing request gets there. */
  reply: {
    packet: { source: "site", destination: "employee", sourcePort: 443, destinationPort: EPHEMERAL_PORT },
    wanted: true,
  },
})

export type Traveler = Flow & {
  flow: FlowId
  route: readonly NodeId[]
  /** Cable being crossed: from route[leg] to route[leg + 1]. */
  leg: number
  progress: number
  /** Seconds since the firewall dropped it, or null while alive. */
  droppedFor: number | null
}

export type Settings = Readonly<{ rules: readonly Rule[], stateful: boolean, webPort: 80 | 443 }>

export type PerimeterState = Readonly<{
  settings: Settings
  lastDecision: (Decision & { flow: FlowId, packet: Packet, correct: boolean }) | null
  /** Totals since the settings last changed. */
  attacksAllowed: number
  wantedDenied: number
  correctStreak: number
  /** Whether a login got to the server encrypted. */
  privateLogin: boolean
}>

const routeOf = ({ source, destination }: Packet): readonly NodeId[] =>
  isInside(source) ? [source, "firewall", "router", destination] : [source, "router", "firewall", destination]

const startWith = (settings: Settings): PerimeterState => ({
  settings,
  lastDecision: null,
  attacksAllowed: 0,
  wantedDenied: 0,
  correctStreak: 0,
  privateLogin: false,
})

/** Endless mix of wanted and unwanted traffic going through one firewall. */
export class Perimeter {
  travelers: Traveler[] = []
  /** Replaced, never mutated, so the interface can compare references. */
  state: PerimeterState

  private readonly connections = new ConnectionTable()
  private launched = 0
  private untilNext = 0

  constructor(settings: Settings) {
    this.state = startWith(settings)
  }

  configure(change: Partial<Settings>) {
    this.state = startWith({ ...this.state.settings, ...change })
  }

  advance(elapsed: number) {
    this.untilNext -= elapsed
    if (this.untilNext <= 0) {
      this.launch(FLOW_SEQUENCE[this.launched++ % FLOW_SEQUENCE.length])
      this.untilNext += LAUNCH_INTERVAL
    }
    for (const traveler of [...this.travelers]) {
      if (traveler.droppedFor !== null) {
        traveler.droppedFor += elapsed
        continue
      }
      traveler.progress += elapsed / LEG_TIME
      if (traveler.progress >= 1) this.arrive(traveler)
    }
    this.travelers = this.travelers.filter(({ leg, route, droppedFor }) =>
      droppedFor === null ? leg < route.length - 1 : droppedFor < DROP_VISIBLE_FOR,
    )
  }

  private launch(flow: FlowId) {
    const { packet, wanted } = createFlows(this.state.settings.webPort)[flow]
    this.travelers.push({ flow, packet, wanted, route: routeOf(packet), leg: 0, progress: 0, droppedFor: null })
  }

  private arrive(traveler: Traveler) {
    const { flow, packet, route, leg } = traveler
    const node = route[leg + 1]
    if (node === "firewall" && !this.inspect(traveler)) {
      traveler.progress = 1
      traveler.droppedFor = 0
      return
    }
    traveler.leg++
    traveler.progress = 0
    if (node !== packet.destination) return
    if (flow === "browsing") this.launch("reply")
    if (flow === "login" && packet.destinationPort === 443) this.state = { ...this.state, privateLogin: true }
  }

  /** Applies the policy to a packet and keeps the score. */
  private inspect({ flow, packet, wanted }: Traveler) {
    const { settings, attacksAllowed, wantedDenied, correctStreak } = this.state
    const decision = decide(packet, settings.rules, settings.stateful ? this.connections : null)
    const allowed = decision.action === "allow"
    // Only a company computer opens connections worth remembering here.
    if (allowed && isInside(packet.source)) this.connections.add(packet)
    const correct = allowed === wanted
    this.state = {
      ...this.state,
      lastDecision: { ...decision, flow, packet, correct },
      attacksAllowed: attacksAllowed + (allowed && !wanted ? 1 : 0),
      wantedDenied: wantedDenied + (!allowed && wanted ? 1 : 0),
      correctStreak: correct ? correctStreak + 1 : 0,
    }
    return allowed
  }
}
