import type { ColorToken } from "@/constants/colors"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export type MapNode = {
  kind: DeviceKind
  position: Vec3
  scale?: number
  /** World units over the device taken by an animation, which the label rises above. */
  clearance?: number
}

/** Ground plate, either a rectangle or a regular shape with some sides. */
export type Plate = { id: string, center: Vec3 } & ({ size: readonly [number, number] } | { radius: number, sides: number })

export type Wall = { id: string, center: Vec3, size: Vec3 }

/** What the headers carry, drawn at the heart of the packet. */
export type Core = "cube" | "ball" | "crystal" | "envelope" | "bars" | "screen" | "nested"

/** Animations that some stops add to the trip of the packet. */
export type Effect =
  /** Data and its confirmations over an arc between two ends. */
  | { kind: "stream", from: Vec3, middle: Vec3, to: Vec3 }
  /** Bits on the cable, as two levels. The ends share the same z. */
  | { kind: "signal", from: Vec3, to: Vec3 }
  /** Unwanted packets that vanish where they hit the wall. */
  | { kind: "blocked", from: Vec3, to: Vec3 }
  /** Small cubes in a row, always in the same direction. */
  | { kind: "pulses", from: Vec3, to: Vec3, color: ColorToken, count: number, size: number }
  /** Rings that spread from a point. */
  | { kind: "waves", center: Vec3, color: ColorToken, reach: number }
  /** The same message for everyone at once. */
  | { kind: "broadcast", from: Vec3, to: readonly Vec3[] }
  /** Floors of the network software, with the ones that the packet never enters left empty. */
  | { kind: "layers", center: Vec3 }
  /** Letters that wait for their turn. */
  | { kind: "queue", from: Vec3, to: Vec3 }
  /** Letters that pile up until someone reads them. */
  | { kind: "pile", center: Vec3 }
  /** Bars that move with a voice. */
  | { kind: "equalizer", center: Vec3 }
  /** Pieces of voice, a few of which are lost for good. */
  | { kind: "voice", from: Vec3, to: Vec3 }
  /** Parts of a video, large or small by their quality. */
  | { kind: "parts", from: Vec3, to: Vec3 }
  /** Parts in store, which run out slowly and come back all at once. */
  | { kind: "reserve", from: Vec3, to: Vec3 }
  /** Passage that hides what goes through it. All points at the same height. */
  | { kind: "tunnel", path: readonly Vec3[], color: ColorToken }

/**
 * A shot is how one stop of the journey is staged. Layers are not places (application,
 * transport and network all run inside the host), so each stop frames the scene on its own
 * instead of mapping one lesson to one device.
 */
export type Shot = {
  /** Point of the map that the camera looks at. */
  target: Vec3
  view: View
  /** Waypoints of the packet. */
  path: readonly Vec3[]
  /** Enlarges the packet where the camera is far away. */
  packetSize?: number
  /** Height of the hop between waypoints. */
  hop?: number
  /** Nodes with the label showing. */
  focus: readonly string[]
  /** Labels of what is not a device. The text of every label is in the messages, under the journey and the id. */
  tags?: readonly { id: string, position: Vec3 }[]
  effects?: readonly Effect[]
}

/** The place where a journey happens. Each one has its own ground, colors and devices. */
export type JourneyMap = {
  theme: {
    plate: ColorToken
    cable: ColorToken
    /** Routers, switches and mail servers. Without it, each kind has its usual color. */
    device?: ColorToken
  }
  core: Core
  nodes: Readonly<Record<string, MapNode>>
  links: readonly (readonly [string, string])[]
  plates: readonly Plate[]
  walls?: readonly Wall[]
}
