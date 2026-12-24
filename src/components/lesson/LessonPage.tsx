import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { journeyOf } from "@/content/journeys"
import type { Mission, StopId } from "@/content/lessons"
import { cssColor } from "@/lib/colors"

import LayerMenu from "./LayerMenu"
import SpeedProvider from "./SpeedProvider"

type LessonPageProps = {
  id: StopId
  children: (missions: readonly Mission[]) => ReactNode
}

/** Full-screen lesson: title bar with the way back, then the lab. */
export default function LessonPage({ id, children }: LessonPageProps) {
  const journey = journeyOf(id)
  // The start is a stop too, so the position in the list is the number of the lesson.
  const index = journey.stops.findIndex((stop) => stop.id === id)
  const { name, color, explore } = journey.stops[index]
  const next = journey.stops[index + 1]

  return (
    <main className="flex min-h-svh flex-col lg:h-svh" style={{ "--ground": cssColor(journey.ground) } as CSSProperties}>
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3">
        <Link href={`${journey.href}#${id}`} className="button">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Jornada
        </Link>
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold">
          <span className="flex size-9 items-center justify-center border-2 border-current text-xl" style={{ color: cssColor(color) }}>
            {index}
          </span>
          {name}
        </h1>
        <p className="text-ink-soft max-lg:hidden">{explore?.tagline}</p>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <LayerMenu journey={journey.id} layer={name} />
          {next?.explore && (
            <Link href={next.explore.href} className="button">
              <span className="sr-only">Próxima lição: </span>
              <span className="max-sm:sr-only">{next.name}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </header>
      <SpeedProvider>{children(explore?.missions ?? [])}</SpeedProvider>
    </main>
  )
}
