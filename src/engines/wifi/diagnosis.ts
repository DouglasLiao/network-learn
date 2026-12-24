import {
  addressAt,
  FAULTS,
  ROUTER_ADDRESS,
  SELF_ASSIGNED,
  TESTS,
  WRONG_GATEWAY,
  type DiagnosisPlace,
  type FaultId,
  type TestId,
} from "@/constants/wifi"
import { createRandom } from "@/engines/random"

import { isSelfAssigned } from "./dhcp"

/** State of everything between the notebook and the page. */
export type World = Readonly<{
  address: string
  /** Where the notebook sends what is not for this network. */
  gateway: string | null
  /** The router holds everyone who has not accepted its terms. */
  portal: boolean
  /** What works. */
  provider: boolean
  resolver: boolean
  site: boolean
}>

export const HEALTHY: World = {
  address: addressAt(0),
  gateway: ROUTER_ADDRESS,
  portal: false,
  provider: true,
  resolver: true,
  site: true,
}

const CHANGES: Record<FaultId, Partial<World>> = {
  dhcp: { address: SELF_ASSIGNED.laptop, gateway: null },
  gateway: { gateway: WRONG_GATEWAY },
  dns: { resolver: false },
  portal: { portal: true },
  provider: { provider: false },
  site: { site: false },
}
export const worldWith = (fault: FaultId): World => ({ ...HEALTHY, ...CHANGES[fault] })

/**
 * `no-route`: the notebook does not even know where to send. `no-neighbor`: nobody has the address of the exit.
 * `silence`: it left, and nothing came back. `redirected`: the router answered in place of the site.
 */
export type Outcome = "ok" | "no-route" | "no-neighbor" | "silence" | "redirected" | "site-error"

export type Result = Readonly<{
  test: TestId
  outcome: Outcome
  /** What the screen shows about the notebook itself. Only in the first test. */
  setup: Pick<World, "address" | "gateway"> | null
  /** Places that the question goes through, and whether an answer comes back from the last one. */
  path: readonly DiagnosisPlace[]
  answered: boolean
}>

type Trip = Pick<Result, "outcome" | "path" | "answered">
const lost = (outcome: Outcome, ...path: DiagnosisPlace[]): Trip => ({ outcome, path, answered: false })
const back = (outcome: Outcome, ...path: DiagnosisPlace[]): Trip => ({ outcome, path, answered: true })

/** Inside the house, the exit is not needed. */
function toRouter({ address }: World): Trip {
  return isSelfAssigned(address) ? lost("no-route", "laptop") : back("ok", "laptop", "router")
}

function toOutside(world: World): Trip {
  if (world.gateway === null) return lost("no-route", "laptop")
  if (world.gateway !== ROUTER_ADDRESS) return lost("no-neighbor", "laptop")
  if (world.portal || !world.provider) return lost("silence", "laptop", "router")
  return back("ok", "laptop", "router", "provider", "outside")
}

/** The router is the DNS server of the house. It asks the one of the provider. */
function toResolver(world: World): Trip {
  const near = toRouter(world)
  if (near.outcome !== "ok") return near
  if (!world.provider) return lost("silence", "laptop", "router")
  return world.resolver ? back("ok", "laptop", "router", "provider") : lost("silence", "laptop", "router", "provider")
}

/** The name comes first. Only then does the browser have where to go. */
function toPage(world: World): Trip {
  const name = toResolver(world)
  if (name.outcome !== "ok") return name
  if (world.portal) return back("redirected", "laptop", "router")
  const way = toOutside(world)
  return way.outcome === "ok" ? back(world.site ? "ok" : "site-error", "laptop", "router", "provider", "site") : way
}

const TRIPS: Record<TestId, (world: World) => Trip> = {
  address: () => back("ok", "laptop"),
  router: toRouter,
  outside: toOutside,
  name: toResolver,
  page: toPage,
}

export const runTest = (test: TestId, world: World): Result => ({
  test,
  ...TRIPS[test](world),
  setup: test === "address" ? { address: world.address, gateway: world.gateway } : null,
})

/** Whether the person would see the same thing on the screen. */
const looksAlike = (a: Result, b: Result) =>
  a.outcome === b.outcome && a.setup?.address === b.setup?.address && a.setup?.gateway === b.setup?.gateway

const separates = (test: TestId, a: FaultId, b: FaultId) =>
  !looksAlike(runTest(test, worldWith(a)), runTest(test, worldWith(b)))

/** Faults that would have given these same results. */
export const suspectsAfter = (results: readonly Result[]) =>
  FAULTS.map(({ id }) => id).filter((fault) =>
    results.every((result) => looksAlike(result, runTest(result.test, worldWith(fault)))),
  )

/** First test that tells two faults apart, among the ones already done if there is one. */
export function clueBetween(guess: FaultId, actual: FaultId, done: readonly TestId[]) {
  const clues = TESTS.map(({ id }) => id).filter((test) => separates(test, guess, actual))
  const seen = clues.find((test) => done.includes(test))
  return { test: seen ?? clues[0], seen: seen !== undefined }
}

/** Every fault once, in an order that depends only on the seed. */
export function shuffledFaults(seed: number): readonly FaultId[] {
  const random = createRandom(seed)
  return FAULTS.map(({ id }) => ({ id, luck: random() }))
    .sort((a, b) => a.luck - b.luck)
    .map(({ id }) => id)
}
