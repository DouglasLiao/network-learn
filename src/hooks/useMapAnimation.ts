import { useSyncExternalStore } from "react"

import { isMapAnimated, isMapAnimatedOnServer, subscribeToMapAnimation } from "@/lib/map-animation"

/** Whether the map of the journeys moves, as the reader left it. */
export const useMapAnimation = () => useSyncExternalStore(subscribeToMapAnimation, isMapAnimated, isMapAnimatedOnServer)
