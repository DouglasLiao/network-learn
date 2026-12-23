import { createContext, useContext, useEffect } from "react"

import type { Stop } from "@/content/lessons"

/** Tells the scene, which outlives the page, what to show. */
export const ShowStopContext = createContext<(stop: Stop) => void>(() => {})

/** Shows a stop on the scene behind the page. It runs again when a page that was hidden comes back. */
export function useShownStop(stop: Stop) {
  const show = useContext(ShowStopContext)
  useEffect(() => show(stop), [show, stop])
}
