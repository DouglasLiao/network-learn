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

/** Something that happens in one go: which texts tell it, with their values, and what moves. */
export type Step<Place extends string, Title extends string, Detail extends string> = Readonly<{
  title: Title
  detail: Detail
  values?: Readonly<Record<string, string | number>>
  flights: readonly Flight<Place>[]
}>
