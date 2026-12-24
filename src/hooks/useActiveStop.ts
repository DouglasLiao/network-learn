import { useEffect, useRef, useState } from "react"

import { STOP_ADDRESS_DELAY } from "@/constants/interface"

/** Whether a click makes this tab leave the page, instead of scrolling it or opening another tab. */
function leavesPage(event: MouseEvent) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return false
  const link = event.target instanceof Element ? event.target.closest("a") : null
  return link !== null && link.target !== "_blank" && link.pathname !== location.pathname
}

/**
 * The section crossing the middle of the screen, by its position in the list. A click on the menu only scrolls the
 * page, so clicking and scrolling lead to the same state. The address follows, so that reloading keeps the place.
 */
export function useActiveStop(ids: readonly string[]) {
  /** Null until the first measurement, since the page may open at any stop. */
  const [active, setActive] = useState<number | null>(null)
  const leaving = useRef(false)

  // Next.js drops a navigation in progress when the address changes. The page may still be scrolling after the click,
  // so nothing is written from then on. The effect runs again if the reader comes back to this page.
  useEffect(() => {
    leaving.current = false
    const onClick = (event: MouseEvent) => {
      if (leavesPage(event)) leaving.current = true
    }
    document.addEventListener("click", onClick, { capture: true })
    return () => document.removeEventListener("click", onClick, { capture: true })
  }, [])

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id))
    // Measured instead of read from the entries: on a slow device those of several frames arrive together, and the last
    // section to enter may not be the one on screen.
    const measure = () => {
      const middle = window.innerHeight / 2
      const shown = sections.findIndex((section) => {
        if (!section) return false
        const { top, bottom } = section.getBoundingClientRect()
        return top <= middle && bottom > middle
      })
      if (shown >= 0) setActive(shown)
    }
    const observer = new IntersectionObserver(measure, { rootMargin: "-50% 0px" })
    sections.forEach((section) => section && observer.observe(section))
    document.addEventListener("scrollend", measure)
    return () => {
      observer.disconnect()
      document.removeEventListener("scrollend", measure)
    }
  }, [ids])

  useEffect(() => {
    if (active === null) return
    // Waits for the scroll to settle: a click on a distant stop passes through the ones between.
    const timer = setTimeout(() => {
      if (leaving.current) return
      const hash = `#${ids[active]}`
      const untouched = active === 0 && location.hash === ""
      if (!untouched && location.hash !== hash) history.replaceState(null, "", hash)
    }, STOP_ADDRESS_DELAY)
    return () => clearTimeout(timer)
  }, [active, ids])

  return active ?? 0
}
