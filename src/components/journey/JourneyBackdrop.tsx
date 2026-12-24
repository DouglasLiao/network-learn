"use client"

import { useMemo, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"

import type { Stop } from "@/content/lessons"
import { HiddenPanelContext } from "@/hooks/useHiddenPanel"
import { useMapAnimation } from "@/hooks/useMapAnimation"
import { ShowStopContext } from "@/hooks/useShownStop"

import SceneBoundary from "./SceneBoundary"

const NetworkScene = dynamic(() => import("@/scenes/journey/NetworkScene"), { ssr: false })

/** Fixed 3D scene behind the pages of the journeys. The page in front says which stop to show. */
export default function JourneyBackdrop({ children }: { children: ReactNode }) {
  const [stop, setStop] = useState<Stop | null>(null)
  const [hidden, setHidden] = useState(false)
  const animated = useMapAnimation()
  const panel = useMemo(() => ({ hidden, setHidden }), [hidden])

  return (
    <ShowStopContext value={setStop}>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <SceneBoundary>{stop && <NetworkScene stop={stop} panelHidden={hidden} animated={animated} />}</SceneBoundary>
      </div>
      <HiddenPanelContext value={panel}>{children}</HiddenPanelContext>
    </ShowStopContext>
  )
}
