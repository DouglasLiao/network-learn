import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { journeyById, type JourneyId } from "@/content/journeys"
import { cssColor } from "@/lib/colors"

import Guide, { GuideButton } from "./Guide"
import HeaderStrip from "./HeaderStrip"
import JourneyMenu from "./JourneyMenu"
import JourneySwitch from "./JourneySwitch"

/** One packet followed from end to end: a section per stop, over the map. */
export default function JourneyPage({ id: journeyId }: { id: JourneyId }) {
  const { stops, payload: usualPayload, skipped, headerNames } = journeyById(journeyId)

  return (
    <>
      <JourneyMenu id={journeyId} />

      {/* Clicks and drags outside the panels belong to the scene behind. */}
      <main className="pointer-events-none relative z-10">
        {stops.map(({ id, name, title, body, headers, payload = usualPayload, color, explore }, i) => {
          const Heading = i === 0 ? "h1" : "h2"
          return (
            <section key={id} id={id} aria-labelledby={`${id}-titulo`} className="flex min-h-svh items-end p-3 lg:items-center lg:p-12">
              <div className="pointer-events-auto w-full border-2 border-ink bg-panel p-5 max-lg:max-h-[52svh] max-lg:overflow-y-auto lg:w-[26rem] lg:p-8">
                {i > 0 && (
                  <p className="mb-3 flex items-center gap-3 font-display text-lg font-semibold" style={{ color: cssColor(color) }}>
                    <span className="flex size-8 items-center justify-center border-2 border-current">{i}</span>
                    {name}
                  </p>
                )}
                <div className="flex items-start justify-between gap-3">
                  <Heading
                    id={`${id}-titulo`}
                    className={`text-balance font-display leading-[1.05] font-bold ${
                      i === 0 ? "text-4xl lg:text-5xl" : "text-3xl lg:text-4xl"
                    }`}
                  >
                    {title}
                  </Heading>
                  {i === 0 && <GuideButton journey={journeyId} />}
                </div>
                <p className="mt-4 leading-relaxed text-ink-soft lg:text-lg">{body}</p>
                {i > 0 && <HeaderStrip headers={headers} payload={payload} skipped={skipped} names={headerNames} />}
                {i === 0 && <JourneySwitch current={journeyId} />}
                {explore && (
                  <Link href={explore.href} className="button button-primary mt-5 w-full">
                    Explorar no simulador
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                )}
              </div>
            </section>
          )
        })}
      </main>

      <Guide journey={journeyId} />
    </>
  )
}
