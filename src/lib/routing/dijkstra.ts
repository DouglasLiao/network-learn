export type Link<Id extends string = string> = {
  id: string;
  a: Id;
  b: Id;
  cost: number;
  up: boolean;
};

/** State of the algorithm after one more node had its shortest distance settled. */
export type Step<Id extends string = string> = {
  settled: readonly Id[];
  distance: Readonly<Record<Id, number>>;
  /** Neighbor through which each distance was reached. */
  previous: Readonly<Record<Id, Id | null>>;
};

const record = <Id extends string, Value>(ids: readonly Id[], valueOf: (id: Id) => Value) =>
  Object.fromEntries(ids.map((id) => [id, valueOf(id)])) as Record<Id, Value>;

/** Every step of Dijkstra's algorithm. Unreachable nodes are never settled. */
export function dijkstra<Id extends string>(nodes: readonly Id[], links: readonly Link<Id>[], source: Id): Step<Id>[] {
  let distance = record(nodes, (id) => (id === source ? 0 : Infinity));
  let previous = record<Id, Id | null>(nodes, () => null);
  const settled: Id[] = [];
  const steps: Step<Id>[] = [];

  for (;;) {
    const [closest] = nodes
      .filter((id) => !settled.includes(id) && distance[id] < Infinity)
      .sort((one, other) => distance[one] - distance[other]);
    if (closest === undefined) return steps;

    settled.push(closest);
    distance = { ...distance };
    previous = { ...previous };
    for (const { a, b, cost, up } of links) {
      if (!up || (a !== closest && b !== closest)) continue;
      const neighbor = a === closest ? b : a;
      if (distance[closest] + cost < distance[neighbor]) {
        distance[neighbor] = distance[closest] + cost;
        previous[neighbor] = closest;
      }
    }
    steps.push({ settled: [...settled], distance, previous });
  }
}

export type NextHops<Id extends string = string> = Readonly<Record<Id, Id | null>>;

/** What each router, computing on its own, puts in its table for one destination. */
export function nextHopsTo<Id extends string>(
  nodes: readonly Id[],
  links: readonly Link<Id>[],
  destination: Id,
): NextHops<Id> {
  return record(nodes, (router) => {
    const previous = dijkstra(nodes, links, router).at(-1)?.previous;
    let hop: Id | null = destination;
    while (hop !== null && previous?.[hop] !== router) hop = previous?.[hop] ?? null;
    return hop;
  });
}

/** Follows the tables hop by hop. Empty when the destination cannot be reached. */
export function routeBetween<Id extends string>(nextHops: NextHops<Id>, source: Id, destination: Id): Id[] {
  const route = [source];
  for (let at = source; at !== destination; ) {
    const next = nextHops[at];
    if (next === null) return [];
    route.push(next);
    at = next;
  }
  return route;
}
