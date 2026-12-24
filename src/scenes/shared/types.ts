export type Vec3 = readonly [number, number, number]

/** World-space area that must stay visible, whatever the shape of the screen. */
export type View = { width: number, height: number }

export type DeviceKind = "laptop" | "home-router" | "core-router" | "switch" | "firewall" | "server" | "phone" | "tv" | "mail-server"

/** What the frame around a lesson stage decides for it. */
export type StageProps = {
  draggable: boolean
  /** Pixels on the right covered by an overlay; the scene is centered in what remains. */
  reservedRight: number
  /** How fast to animate, as a multiple of the usual speed. */
  speed: number
}
