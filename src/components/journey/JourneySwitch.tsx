import Link from "next/link"

import { JOURNEYS, type JourneyId } from "@/content/journeys"

/** Chooses which packet to follow. Links, since each journey has its own address. */
export default function JourneySwitch({ current }: { current: JourneyId }) {
  return (
    <nav aria-label="Jornadas" className="mt-5">
      <p className="mb-2 text-sm text-ink-muted">O que acompanhar</p>
      <ul className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {JOURNEYS.map(({ id, name, href }) => (
          <li key={id}>
            <Link href={href} aria-current={id === current ? "page" : undefined} className="button mode-button w-full px-0">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
