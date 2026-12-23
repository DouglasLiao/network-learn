import type { Vec3 } from "@/scenes/shared/types"

import { NODES } from "../topology"

/** Unwanted packets that stop at the firewall, one per lane (z). */
export const BLOCKED = { lanes: [-5.5, -8.5, -5.2], fromX: 9, wallX: 13.3, size: 0.42 }

/** Bits drawn over the cable between the switch and the firewall. */
export const SIGNAL = {
  /** "GET" in ASCII, the first bytes of the request. */
  bits: "010001110100010101010100",
  fromX: 6.9,
  toX: 11.3,
  z: -7,
  high: 1.1,
  low: 0.18,
}

/** Arc between both hosts, and how many packets travel along it in each direction. */
export const STREAM: { start: Vec3, middle: Vec3, end: Vec3, segments: number, acks: number } = {
  start: [NODES.host.position[0], 3.4, NODES.host.position[2]],
  middle: [2.5, 14, 1],
  end: [NODES.server.position[0], 5.2, NODES.server.position[2]],
  segments: 5,
  acks: 3,
}
