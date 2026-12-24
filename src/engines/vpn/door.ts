import { ARRIVALS, ASSOCIATIONS, FIRST_NUMBER, type Association, type WebKind } from "@/constants/vpn"

export type SealedPacket = Readonly<{ number: number, spi: string, outer: string, source: string, destination: string }>

/** Which rule of an association the packet inside breaks. */
export type Mismatch = "source" | "destination"
export type Ending = "delivered" | "blocked" | "unknown" | "intruder" | "wasted"

export type DoorState = Readonly<{
  /** Packets seen so far, this one included. */
  count: number
  packet: SealedPacket
  /** Association whose keys opened it. Null while it is closed. */
  opened: Association | null
  /** Associations tried without success. */
  tried: readonly string[]
  /** Set once the packet was dealt with. */
  ending: Ending | null
  web: WebKind
  /** Request that someone on the internal network saw go by, latest one only. */
  passed: WebKind | null
  right: number
  /** What was already done, for the missions. */
  delivered: boolean
  blocked: boolean
  hidden: boolean
}>

const packetAt = (count: number): SealedPacket => ({ ...ARRIVALS[(count - 1) % ARRIVALS.length], number: FIRST_NUMBER + count - 1 })

export const START: DoorState = {
  count: 1,
  packet: packetAt(1),
  opened: null,
  tried: [],
  ending: null,
  web: "http",
  passed: null,
  right: 0,
  delivered: false,
  blocked: false,
  hidden: false,
}

const toNumber = (address: string) => address.split(".").reduce((value, byte) => value * 256 + Number(byte), 0)

/** Whether an address belongs to a range like 10.2.0.0/16. */
export function inRange(address: string, range: string) {
  const [base, length] = range.split("/")
  const size = 2 ** (32 - Number(length))
  return Math.floor(toNumber(address) / size) === Math.floor(toNumber(base) / size)
}

/** The check of RFC 4301, 5.2: what came out of the tunnel has to be what was agreed for it. */
export function mismatchOf(
  { source, destination }: Pick<SealedPacket, "source" | "destination">,
  association: Pick<Association, "source" | "destination">,
): Mismatch | null {
  if (!inRange(source, association.source)) return "source"
  return inRange(destination, association.destination) ? null : "destination"
}

const associationOf = ({ spi }: SealedPacket) => ASSOCIATIONS.find((association) => association.spi === spi)

/** Tries the keys of an association. With the wrong ones, the integrity check fails and nothing is opened. */
export function openWith(state: DoorState, spi: string): DoorState {
  if (state.opened || state.ending || state.tried.includes(spi)) return state
  const association = associationOf(state.packet)
  return association?.spi === spi ? { ...state, opened: association } : { ...state, tried: [...state.tried, spi] }
}

const isRight = (ending: Ending) => ending !== "intruder" && ending !== "wasted"
const finish = (state: DoorState, ending: Ending): DoorState => ({
  ...state,
  ending,
  right: state.right + (isRight(ending) ? 1 : 0),
})

export function discard(state: DoorState): DoorState {
  if (state.ending) return state
  if (!state.opened) return finish(state, associationOf(state.packet) ? "wasted" : "unknown")
  if (!mismatchOf(state.packet, state.opened)) return finish(state, "wasted")
  return { ...finish(state, "blocked"), blocked: true }
}

export function deliver(state: DoorState): DoorState {
  if (state.ending || !state.opened) return state
  const passed = state.web
  if (mismatchOf(state.packet, state.opened)) return { ...finish(state, "intruder"), passed }
  return {
    ...finish(state, "delivered"),
    passed,
    delivered: true,
    // Only after having seen it in the clear.
    hidden: state.hidden || (state.passed === "http" && passed === "https"),
  }
}

export const next = (state: DoorState): DoorState =>
  state.ending
    ? { ...state, count: state.count + 1, packet: packetAt(state.count + 1), opened: null, tried: [], ending: null }
    : state

/** How the server is reached. A packet already delivered does not change. */
export const withWeb = (state: DoorState, web: WebKind): DoorState => ({ ...state, web })
