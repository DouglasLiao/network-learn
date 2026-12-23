import { UNREACHABLE_DISTANCE } from "@/constants/routing"

import { record, type Link } from "./dijkstra"

export type VectorEntry<Id extends string = string> = { distance: number, nextHop: Id | null }

/** What every router believes about one destination. */
export type Vector<Id extends string = string> = Readonly<Record<Id, VectorEntry<Id>>>

/** Before any exchange, only the destination knows how to reach itself. */
export const emptyVector = <Id extends string>(nodes: readonly Id[], destination: Id): Vector<Id> =>
  record(nodes, (id) => ({ distance: id === destination ? 0 : Infinity, nextHop: null }))

/**
 * One synchronous round of the distance vector algorithm (Bellman-Ford): every router hears what its
 * neighbors believed in the previous round and keeps the cheapest offer. Nobody knows the map, so bad
 * news travels slowly and routers may point at each other for a while.
 */
export function exchangeVectors<Id extends string>(
  nodes: readonly Id[],
  links: readonly Link<Id>[],
  destination: Id,
  current: Vector<Id>,
): Vector<Id> {
  return record(nodes, (router) => {
    if (router === destination) return current[router]
    let best: VectorEntry<Id> = { distance: Infinity, nextHop: null }
    for (const { a, b, cost, up } of links) {
      if (!up || (a !== router && b !== router)) continue
      const neighbor = a === router ? b : a
      const distance = cost + current[neighbor].distance
      if (distance >= UNREACHABLE_DISTANCE) continue
      // On a tie the route stays as it is.
      const keeps = distance === best.distance && neighbor === current[router].nextHop
      if (distance < best.distance || keeps) best = { distance, nextHop: neighbor }
    }
    return best
  })
}

export const sameVector = <Id extends string>(nodes: readonly Id[], one: Vector<Id>, other: Vector<Id>) =>
  nodes.every((id) => one[id].distance === other[id].distance && one[id].nextHop === other[id].nextHop)
