import type { FlightTone } from "@/constants/ping"

/** One message that crosses the stage, from place to place. */
export type Flight<Place extends string> = Readonly<{
  path: readonly Place[]
  tone: FlightTone
  /** Dropped at the end of its path. */
  lost?: boolean
  /** Share of the step that passes before it leaves, for messages sent one after another. */
  start?: number
}>

/** Something that happens in one go: what is said about it, and what moves. */
export type Step<Place extends string> = Readonly<{
  title: string
  detail: string
  flights: readonly Flight<Place>[]
}>
