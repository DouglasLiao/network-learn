import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** False in the HTML sent by the server, true once React answers to the controls. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
