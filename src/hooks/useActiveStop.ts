import { useEffect, useState } from "react"

import { STOP_ADDRESS_DELAY } from "@/constants/interface"

/**
 * The section crossing the middle of the screen, by its position in the list. A click on the menu only scrolls the
 * page, so clicking and scrolling lead to the same state. The address follows, so that reloading keeps the place.
 */
export function useActiveStop(ids: readonly string[]) {
  /** Null until the first measurement, since the page may open at any stop. */
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id))
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.findLast(({ isIntersecting }) => isIntersecting)
        if (entered) setActive(sections.findIndex((section) => section === entered.target))
      },
      { rootMargin: "-50% 0px" },
    )
    sections.forEach((section) => section && observer.observe(section))
    return () => observer.disconnect()
  }, [ids])

  useEffect(() => {
    if (active === null) return
    // Waits for the scroll to settle: a click on a distant stop passes through the ones between.
    const timer = setTimeout(() => {
      const hash = `#${ids[active]}`
      const untouched = active === 0 && location.hash === ""
      if (!untouched && location.hash !== hash) history.replaceState(null, "", hash)
    }, STOP_ADDRESS_DELAY)
    // Next.js drops a navigation in progress when the address changes, so a click goes first.
    const cancel = () => clearTimeout(timer)
    document.addEventListener("click", cancel, { capture: true })
    return () => {
      cancel()
      document.removeEventListener("click", cancel, { capture: true })
    }
  }, [active, ids])

  return active ?? 0
}
