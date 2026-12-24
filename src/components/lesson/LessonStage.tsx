"use client"

import type { ReactNode } from "react"

import SceneBoundary from "@/components/journey/SceneBoundary"
import type { LegendItem } from "@/constants/colors"
import { MISSIONS_PANEL_WIDTH } from "@/constants/interface"
import type { Mission } from "@/content/lessons"
import { useIsDesktop } from "@/hooks/useIsDesktop"
import { useSpeed } from "@/hooks/useSpeed"
import { cssColor } from "@/lib/colors"
import type { StageProps } from "@/scenes/shared/types"

import Missions from "./Missions"

type LessonStageProps = {
  missions: readonly Mission[]
  legend: readonly LegendItem[]
  children: (stage: StageProps) => ReactNode
}

function SceneNotice() {
  return (
    <p className="max-w-sm p-4 text-sm">
      A cena 3D não abriu. Ela precisa do WebGL, que pode estar desligado neste navegador. Os controles, os textos e as missões
      continuam funcionando.
    </p>
  )
}

/** Frame of the 3D stage, with the missions and the color legend over it. */
export default function LessonStage({ missions, legend, children }: LessonStageProps) {
  const isDesktop = useIsDesktop()
  const { speed } = useSpeed()

  return (
    <section aria-label="Simulação" className="stage relative h-[46svh] border-2 border-ink/25 lg:h-auto lg:min-h-52 lg:flex-1">
      {/* Dragging the view would trap touch scrolling in the stacked mobile layout. */}
      <SceneBoundary fallback={<SceneNotice />}>
        {children({ draggable: isDesktop, reservedRight: isDesktop ? MISSIONS_PANEL_WIDTH : 0, speed })}
      </SceneBoundary>

      <div className="pointer-events-none absolute top-3 right-3 w-72 border-2 border-ink/25 bg-panel p-3 max-lg:hidden">
        <Missions missions={missions} />
      </div>
      <ul className="pointer-events-none absolute bottom-3 left-3 space-y-0.5 bg-panel px-2 py-1.5 text-xs">
        {legend.map(({ color, label }) => (
          <li key={label} className="flex items-center gap-2">
            <span className="size-2.5" style={{ backgroundColor: cssColor(color) }} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}
