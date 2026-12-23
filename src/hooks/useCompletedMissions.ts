import { useSyncExternalStore } from "react"

import { getCompletedMissions, getServerMissions, subscribeToMissions } from "@/lib/progress"

export const useCompletedMissions = () =>
  useSyncExternalStore(subscribeToMissions, getCompletedMissions, getServerMissions)
