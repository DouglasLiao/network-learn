import type { ReactNode } from "react"

import JourneyBackdrop from "@/components/journey/JourneyBackdrop"

/** Shared by every journey, so that the 3D scene survives the change of page and can travel from map to map. */
export default function JourneysLayout({ children }: { children: ReactNode }) {
  return <JourneyBackdrop>{children}</JourneyBackdrop>
}
