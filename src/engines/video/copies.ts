import {
  CDN_DNS_TRIP,
  COPY_SERVERS,
  COPY_SPACE,
  COPY_STEP_TIME,
  RESOLVERS,
  TRIPS,
  type CopyServerId,
  type FilmId,
  type Health,
  type PlaceId,
  type ResolverId,
} from "@/constants/video"

export type CopyRequest = Readonly<{
  film: FilmId
  resolver: ResolverId
  health: Readonly<Record<CopyServerId, Health>>
}>

type Lists = Readonly<Record<CopyServerId, readonly FilmId[]>>
export type Copies = Readonly<{
  /** Films in each server, the latest watched first. */
  stored: Lists
  /** Films that each server once had and threw away. */
  dropped: Lists
}>
const NOTHING: Lists = { city: [], other: [], abroad: [] }
export const NO_COPIES: Copies = { stored: NOTHING, dropped: NOTHING }

export type Spot = PlaceId | "viewer" | "resolver" | "dns"
export type StepKind = "name" | "open" | "ask" | "film"
export type Step = Readonly<{
  kind: StepKind
  from: Spot
  to: Spot
  /** Milliseconds on the way. */
  time: number
}>

export type Delivery = Readonly<{
  film: FilmId
  /** Who delivered the film. */
  server: PlaceId
  /** Whether a closer server could have done it. */
  detour: boolean
  /** Whether the server already had the film. */
  hit: boolean
  /** Whether it had once been there. */
  again: boolean
  /** Film that lost its place to this one. */
  evicted: FilmId | null
  steps: readonly Step[]
  /** Milliseconds from the click to the beginning of the film. */
  total: number
  /** What the servers hold afterwards. */
  copies: Copies
}>

/** Closest server that can take one more viewer, or the origin when there is none. */
export function chooseServer(from: CopyServerId, health: CopyRequest["health"]): PlaceId {
  const ready = COPY_SERVERS.filter(({ id }) => health[id] === "ready").map(({ id }) => id)
  return ready.length > 0 ? ready.reduce((best, id) => (TRIPS[from][id] < TRIPS[from][best] ? id : best)) : "origin"
}

function remember({ stored, dropped }: Copies, server: CopyServerId, film: FilmId) {
  const films = [film, ...stored[server].filter((id) => id !== film)]
  const evicted = films[COPY_SPACE] ?? null
  const gone = dropped[server].filter((id) => id !== film)
  return {
    evicted,
    copies: {
      stored: { ...stored, [server]: films.slice(0, COPY_SPACE) },
      dropped: { ...dropped, [server]: evicted ? [...gone, evicted] : gone },
    },
  }
}

/** Follows a request, from the question to the DNS to the beginning of the film. */
export function deliver(before: Copies, { film, resolver: resolverId, health }: CopyRequest): Delivery {
  const resolver = RESOLVERS.find(({ id }) => id === resolverId) ?? RESOLVERS[0]
  // The CDN only sees the address of the resolver, unless this one tells the network of who asks.
  const seenFrom = resolver.tellsClient ? "city" : resolver.place
  const server = chooseServer(seenFrom, health)
  const hit = server === "origin" || before.stored[server].includes(film)
  const steps: Step[] = []
  const go = (kind: StepKind, from: Spot, to: Spot, roundTrip: number) =>
    steps.push({ kind, from, to, time: roundTrip / 2 })

  const toResolver = TRIPS.city[resolver.place]
  go("name", "viewer", "resolver", toResolver)
  go("name", "resolver", "dns", CDN_DNS_TRIP)
  go("name", "dns", "resolver", CDN_DNS_TRIP)
  go("name", "resolver", "viewer", toResolver)
  // One round trip for TCP and another for TLS.
  const toServer = TRIPS.city[server]
  for (let trip = 0; trip < 2; trip++) {
    go("open", "viewer", server, toServer)
    go("open", server, "viewer", toServer)
  }
  go("ask", "viewer", server, toServer)
  if (!hit) {
    go("ask", server, "origin", TRIPS[server].origin)
    go("film", "origin", server, TRIPS[server].origin)
  }
  go("film", server, "viewer", toServer)

  return {
    film,
    server,
    detour: server !== chooseServer("city", health),
    hit,
    again: server !== "origin" && before.dropped[server].includes(film),
    steps,
    total: steps.reduce((sum, { time }) => sum + time, 0),
    ...(server === "origin" ? { evicted: null, copies: before } : remember(before, server, film)),
  }
}

/** Step being shown after some seconds, how much of it is done (0 to 1), and the milliseconds simulated so far. */
export function stepAt({ steps }: Delivery, seconds: number) {
  let left = seconds
  let before = 0
  for (const step of steps) {
    const shown = COPY_STEP_TIME.fixed + step.time * COPY_STEP_TIME.perMillisecond
    if (left < shown) return { step, progress: left / shown, time: before + (left / shown) * step.time }
    left -= shown
    before += step.time
  }
  return null
}

/** Seconds since the request being shown began. */
export class CopyClock {
  now = 0

  restart() {
    this.now = 0
  }

  advance(elapsed: number) {
    this.now += elapsed
  }
}
