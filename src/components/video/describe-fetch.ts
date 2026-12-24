import { USE_LIMITS } from "@/constants/video"
import type { Fetching, FetchSettings } from "@/engines/video/fetching"

/** What a finished download teaches. */
export function describeFetch({ mode, distance }: FetchSettings, { used }: Fetching) {
  if (used < USE_LIMITS.waste) return mode === "fresh" ? "wasteOpening" : "wasteAsking"
  if (used < USE_LIMITS.good) return mode === "fresh" ? "fairOpening" : "fairAsking"
  return distance === "near" ? "goodNear" : "goodFar"
}
