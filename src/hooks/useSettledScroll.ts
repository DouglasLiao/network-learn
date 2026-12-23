import { useEffect } from "react"

import { SETTLE_THRESHOLD } from "@/constants/interface"

/** Pixels. Zoomed pages put sections at fractional positions. */
const TOLERANCE = 2

/**
 * When a scroll ends between two sections, finishes the way to the one the reader was heading to, which is where a
 * click on the menu stops. CSS scroll snapping would not do: it brings each step of a mouse wheel back to the start.
 */
export function useSettledScroll(ids: readonly string[], enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    /** Where the page last came to rest at a stop. The next scroll may interrupt the way to another one. */
    let origin = window.scrollY

    const settle = () => {
      const sections = ids.flatMap((id) => document.getElementById(id) ?? [])
      const screen = window.innerHeight
      const resting = sections.some((section) => {
        const { top, bottom } = section.getBoundingClientRect()
        // Sections taller than the screen can be read from top to bottom.
        return Math.abs(top) <= TOLERANCE || (top < 0 && bottom >= screen - TOLERANCE)
      })
      if (resting) {
        origin = window.scrollY
        return
      }

      const above = (section: HTMLElement) => section.getBoundingClientRect().top < 0
      const previous = sections.findLast(above)
      const next = sections.find((section) => !above(section))
      const moved = window.scrollY - origin
      const forward = Math.abs(moved) > screen * SETTLE_THRESHOLD ? moved > 0 : moved < 0
      const goal = forward ? next : previous
      const tall = goal !== undefined && goal.offsetHeight > screen + TOLERANCE
      goal?.scrollIntoView({ block: tall && !forward ? "end" : "start" })
    }

    // Browsers without this event only leave the page where the reader stopped.
    document.addEventListener("scrollend", settle)
    return () => document.removeEventListener("scrollend", settle)
  }, [enabled, ids])
}
