import { RULE_FIELDS, type ADDRESSES } from "@/constants/security"

export type HostId = keyof typeof ADDRESSES

export type Packet = {
  source: HostId
  destination: HostId
  sourcePort: number
  destinationPort: number
}

export type Action = "allow" | "deny"
export type SourceFilter = "any" | "admin" | "company"
export type DestinationFilter = "any" | "server" | "employee"
export type PortFilter = "any" | 80 | 443 | 22 | 5432

export type Rule = {
  id: number
  action: Action
  source: SourceFilter
  destination: DestinationFilter
  /** Destination port. */
  port: PortFilter
}

export type Decision = {
  action: Action
  /** Rule that decided, or why none did. */
  by: Rule | "connection" | "default"
}

export const isInside = (host: HostId) => host === "server" || host === "employee"

const matches = ({ source, destination, port }: Rule, packet: Packet) =>
  (source === "any" || (source === "company" ? isInside(packet.source) : source === packet.source)) &&
  (destination === "any" || destination === packet.destination) &&
  (port === "any" || port === packet.destinationPort)

const keyOf = (from: HostId, fromPort: number, to: HostId, toPort: number) => `${from}:${fromPort}>${to}:${toPort}`

/** Connections opened by packets that were let through. */
export class ConnectionTable {
  private readonly open = new Set<string>()

  add({ source, sourcePort, destination, destinationPort }: Packet) {
    this.open.add(keyOf(source, sourcePort, destination, destinationPort))
  }

  /** Whether the packet goes the opposite way of a known connection. */
  isReply({ source, sourcePort, destination, destinationPort }: Packet) {
    return this.open.has(keyOf(destination, destinationPort, source, sourcePort))
  }
}

/** The first rule that matches decides. What no rule mentions is denied. */
export function decide(packet: Packet, rules: readonly Rule[], connections: ConnectionTable | null): Decision {
  if (connections?.isReply(packet)) return { action: "allow", by: "connection" }
  const rule = rules.find((candidate) => matches(candidate, packet))
  return rule ? { action: rule.action, by: rule } : { action: "deny", by: "default" }
}

/** Earlier rule that already catches everything this one would, or undefined. */
export function shadowOf(rules: readonly Rule[], index: number): Rule | undefined {
  const rule = rules[index]
  return rules.slice(0, index).find((earlier) =>
    RULE_FIELDS.every((field) => earlier[field] === "any" || earlier[field] === rule[field]),
  )
}
