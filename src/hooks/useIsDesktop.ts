import { DESKTOP_QUERY } from "@/constants/interface"

import { useMediaQuery } from "./useMediaQuery"

export const useIsDesktop = () => useMediaQuery(DESKTOP_QUERY, true)
