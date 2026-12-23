import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 18.5, height: 12.5 }
export const HOST_X = -8.5
export const SERVER_X = 8.5

/** Where packets leave and arrive, and the side of the road taken by each kind. */
export const LANE = { start: -6.6, end: 7, data: 0.75, ack: -0.75 }
export const PACKET = { height: 0.75, dataSize: 0.62, ackSize: 0.32 }
/** World units per round trip that a lost packet falls, and the depth where it disappears. */
export const FALL = { speed: 6, depth: 1.5 }

export const ANCHORS: Record<string, Vec3> = {
  client: [HOST_X, -0.6, 2.2],
  server: [SERVER_X, -0.6, 2.2],
  control: [0, 2.4, 0],
}
