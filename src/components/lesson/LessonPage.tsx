import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { LESSONS, type Mission, type StopId } from "@/content/lessons"
import { cssColor } from "@/lib/colors"

type LessonPageProps = {
  id: StopId
  tagline: string
  children: (missions: readonly Mission[]) => ReactNode
}

/** Full-screen lesson: title bar with the way back, then the lab. */
export default function LessonPage({ id, tagline, children }: LessonPageProps) {
  const index = LESSONS.findIndex((lesson) => lesson.id === id)
  const { name, color, explore } = LESSONS[index]
  const next = LESSONS[index + 1]

  return (
    <main className="flex min-h-svh flex-col lg:h-svh">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3">
        <Link href={`/#${id}`} className="button">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Jornada
        </Link>
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold">
          <span className="flex size-9 items-center justify-center border-2 border-current text-xl" style={{ color: cssColor(color) }}>
            {index + 1}
          </span>
          {name}
        </h1>
        <p className="text-ink-soft max-lg:hidden">{tagline}</p>
        {next?.explore && (
          <Link href={next.explore.href} className="button ml-auto">
            <span className="sr-only">Próxima lição: </span>
            <span className="max-sm:sr-only">{next.name}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </header>
      {children(explore?.missions ?? [])}
    </main>
  )
}
