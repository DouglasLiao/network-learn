"use client"

import { useId } from "react"
import Link from "next/link"
import { ArrowLeftRight } from "lucide-react"

import { JOURNEYS, type Journey } from "@/content/journeys"

/** The same layer in the other journeys. A menu, since almost every journey has a lesson for almost every layer. */
export default function LayerMenu({ journey, layer }: { journey: Journey["id"], layer: string }) {
  const id = useId()
  const lessons = JOURNEYS.flatMap(({ id: journeyId, short, stops }) => {
    const href = stops.find(({ name }) => name === layer)?.explore?.href
    return href && journeyId !== journey ? [{ href, short }] : []
  })

  return (
    <>
      <button type="button" className="button" popoverTarget={id}>
        <ArrowLeftRight aria-hidden="true" className="size-4" />
        <span className="max-sm:sr-only">Outras jornadas</span>
      </button>
      {/* The page may stay in the document after the navigation, and would come back with the menu open. */}
      <nav
        id={id}
        popover="auto"
        aria-label={`${layer} nas outras jornadas`}
        className="layer-menu"
        onClick={({ currentTarget }) => currentTarget.hidePopover()}
      >
        <ul className="grid gap-1.5">
          {lessons.map(({ href, short }) => (
            <li key={href}>
              <Link href={href} className="button w-full">
                {`Ver ${short}`}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
