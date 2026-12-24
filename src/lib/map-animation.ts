import { MAP_STILL_STORAGE_KEY } from "@/constants/site"

const listeners = new Set<() => void>()
let current: boolean | null = null

function load() {
  try {
    return localStorage.getItem(MAP_STILL_STORAGE_KEY) === null
  } catch {
    // Storage may be blocked: the choice then lasts only for this visit.
    return true
  }
}

/** Whether the map of the journeys moves. It does, until the reader says otherwise. */
export const isMapAnimated = () => (current ??= load())
/** The server cannot read the storage. */
export const isMapAnimatedOnServer = () => true

function publish(next: boolean) {
  current = next
  listeners.forEach((listener) => listener())
}

export function subscribeToMapAnimation(listener: () => void) {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === MAP_STILL_STORAGE_KEY || key === null) publish(load())
  }
  listeners.add(listener)
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function setMapAnimated(animated: boolean) {
  try {
    if (animated) localStorage.removeItem(MAP_STILL_STORAGE_KEY)
    else localStorage.setItem(MAP_STILL_STORAGE_KEY, "1")
  } catch {
    // Same as in load(): keep going without persistence.
  }
  publish(animated)
}
