import { REDUCED_MOTION_QUERY } from "@/constants/interface"

import { useMediaQuery } from "./useMediaQuery"

export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY, false)
