"use client";

import type { ReactNode } from "react";

import SceneBoundary from "@/components/journey/SceneBoundary";
import type { Mission } from "@/content/lessons";

import Missions from "./Missions";
import { useIsDesktop } from "./useIsDesktop";

/** Space taken by the missions panel over the stage, margins included. */
const MISSIONS_WIDTH = 300;

export type StageProps = { draggable: boolean; reservedRight: number };

type LessonStageProps = {
  missions: readonly Mission[];
  legend: readonly { color: string; label: string }[];
  children: (stage: StageProps) => ReactNode;
};

/** Frame of the 3D stage, with the missions and the color legend over it. */
export default function LessonStage({ missions, legend, children }: LessonStageProps) {
  const isDesktop = useIsDesktop();

  return (
    <section aria-label="Simulação" className="relative h-[46svh] border-2 border-ink/25 lg:h-auto lg:min-h-52 lg:flex-1">
      {/* Dragging the view would trap touch scrolling in the stacked mobile layout. */}
      <SceneBoundary>{children({ draggable: isDesktop, reservedRight: isDesktop ? MISSIONS_WIDTH : 0 })}</SceneBoundary>

      <div className="pointer-events-none absolute top-3 right-3 w-72 border-2 border-ink/25 bg-panel p-3 max-lg:hidden">
        <Missions missions={missions} />
      </div>
      <ul className="pointer-events-none absolute bottom-3 left-3 space-y-0.5 bg-panel px-2 py-1.5 text-xs">
        {legend.map(({ color, label }) => (
          <li key={label} className="flex items-center gap-2">
            <span className="size-2.5" style={{ backgroundColor: color }} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
