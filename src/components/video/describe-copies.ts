import type { CopyRequest, Delivery } from "@/engines/video/copies"

/** What a finished request teaches. */
export function describeDelivery({ server, detour, hit, again, evicted }: Delivery, health: CopyRequest["health"]) {
  if (server === "origin") return "origin"
  if (detour) return "detour"
  if (health.city !== "ready") return health.city
  if (hit) return "hit"
  // A film was only discarded because the server was full, so its return always takes the place of another.
  if (again) return "returned"
  return evicted ? "evicted" : "stored"
}
