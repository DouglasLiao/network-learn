"use client"

import { useId } from "react"
import { useTranslations } from "next-intl"
import { ArrowLeftRight } from "lucide-react"

import LocaleLink from "@/components/LocaleLink"
import { JOURNEYS, type JourneyId } from "@/content/journeys"
import type { LayerId } from "@/content/lessons"

/** The same layer in the other journeys. A menu, since almost every journey has a lesson for almost every layer. */
export default function LayerMenu({ journey, layer }: { journey: JourneyId, layer: LayerId }) {
  const t = useTranslations("common")
  const id = useId()
  const lessons = JOURNEYS.flatMap(({ id: journeyId, stops }) => {
    const href = stops.find((stop) => stop.layer === layer)?.explore?.href
    return href && journeyId !== journey ? [{ href, journeyId }] : []
  })

  return (
    <>
      <button type="button" className="button" popoverTarget={id}>
        <ArrowLeftRight aria-hidden="true" className="size-4" />
        <span className="max-sm:sr-only">{t("lesson.others")}</span>
      </button>
      {/* The page may stay in the document after the navigation, and would come back with the menu open. */}
      <nav
        id={id}
        popover="auto"
        aria-label={t("lesson.othersOf", { layer: t(`layers.${layer}`) })}
        className="layer-menu"
        onClick={({ currentTarget }) => currentTarget.hidePopover()}
      >
        <ul className="grid gap-1.5">
          {lessons.map(({ href, journeyId: other }) => (
            <li key={href}>
              <LocaleLink href={href} className="button w-full">
                {t(`journeys.${other}.see`)}
              </LocaleLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
