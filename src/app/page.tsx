import Link from "next/link"
import { ArrowRight } from "lucide-react"

import Guide, { GuideButton } from "@/components/journey/Guide"
import HeaderStrip from "@/components/journey/HeaderStrip"
import JourneyStage from "@/components/journey/JourneyStage"
import { STOPS } from "@/content/lessons"
import { cssColor } from "@/lib/colors"

export default function Home() {
  return (
    <>
      <JourneyStage />

      {/* Clicks and drags outside the panels belong to the scene behind. */}
      <main className="pointer-events-none relative z-10">
        {STOPS.map(({ id, name, title, body, headers, color, explore }, i) => {
          const Heading = i === 0 ? "h1" : "h2"
          return (
            <section key={id} id={id} aria-labelledby={`${id}-titulo`} className="h-[170svh]">
              <div className="sticky top-0 flex h-svh items-end p-3 lg:items-center lg:p-12">
                <div className="pointer-events-auto w-full border-2 border-ink bg-panel p-5 max-lg:max-h-[52svh] max-lg:overflow-y-auto lg:w-[26rem] lg:p-8">
                  {i > 0 && (
                    <p className="mb-3 flex items-center gap-3 font-display text-lg font-semibold" style={{ color: cssColor(color) }}>
                      <span className="flex size-8 items-center justify-center border-2 border-current">{i}</span>
                      {name}
                    </p>
                  )}
                  <Heading
                    id={`${id}-titulo`}
                    className={`text-balance font-display leading-[1.05] font-bold ${
                      i === 0 ? "text-4xl lg:text-6xl" : "text-3xl lg:text-4xl"
                    }`}
                  >
                    {title}
                  </Heading>
                  <p className="mt-4 leading-relaxed text-ink-soft lg:text-lg">{body}</p>
                  {i > 0 && <HeaderStrip headers={headers} />}
                  {i === 0 && <GuideButton className="mt-5 w-full" />}
                  {explore && (
                    <Link href={explore.href} className="button button-primary mt-5 w-full">
                      Explorar no simulador
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  )}
                </div>
              </div>
            </section>
          )
        })}
      </main>

      <Guide />
    </>
  )
}
