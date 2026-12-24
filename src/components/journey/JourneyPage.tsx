import { useTranslations } from "next-intl"
import { ArrowRight } from "lucide-react"

import LocaleLink from "@/components/LocaleLink"
import SiteFooter from "@/components/SiteFooter"
import { journeyById, type JourneyId } from "@/content/journeys"
import { cssColor } from "@/lib/colors"

import Guide, { GuideButton } from "./Guide"
import HeaderStrip from "./HeaderStrip"
import JourneyMenu from "./JourneyMenu"
import JourneySwitch from "./JourneySwitch"
import StopPanel from "./StopPanel"

/** One packet followed from end to end: a section per stop, over the map. */
export default function JourneyPage({ id: journeyId }: { id: JourneyId }) {
  const t = useTranslations("common")
  const texts = useTranslations("stops")
  const { stops, payload: usualPayload, skipped, headerNames } = journeyById(journeyId)

  return (
    <>
      <JourneyMenu id={journeyId} />

      {/* Clicks and drags outside the panels belong to the scene behind. */}
      <main className="pointer-events-none relative z-10">
        {stops.map(({ id, layer, headers, payload = usualPayload, color, explore }, i) => {
          const Heading = i === 0 ? "h1" : "h2"
          const heading = (
            <Heading
              id={`${id}-titulo`}
              className={`text-balance font-display leading-[1.05] font-bold ${
                i === 0 ? "text-4xl lg:text-5xl" : "mt-2 text-3xl lg:text-4xl"
              }`}
            >
              {texts(`${id}.title`)}
            </Heading>
          )
          return (
            <section key={id} id={id} aria-labelledby={`${id}-titulo`} className="relative flex min-h-svh flex-col justify-end gap-3 p-3 max-lg:pb-17 lg:justify-center lg:p-12">
              <StopPanel
                heading={i === 0 ? heading : (
                  <p className="flex min-h-10 items-center gap-3 font-display text-lg font-semibold" style={{ color: cssColor(color) }}>
                    <span className="flex size-8 items-center justify-center border-2 border-current">{i}</span>
                    {t(`layers.${layer}`)}
                  </p>
                )}
                aside={i === 0 && <GuideButton journey={journeyId} />}
              >
                {i > 0 && heading}
                <p className="mt-4 leading-relaxed text-ink-soft lg:text-lg">{texts(`${id}.body`)}</p>
                {i > 0 && <HeaderStrip headers={headers} payload={payload} skipped={skipped} names={headerNames} />}
                {i === 0 && <JourneySwitch current={journeyId} />}
                {explore && (
                  <LocaleLink href={explore.href} className="button button-primary mt-5 w-full">
                    {t("journey.explore")}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </LocaleLink>
                )}
              </StopPanel>
              {i === stops.length - 1 && <SiteFooter className="absolute max-lg:right-3 max-lg:bottom-3 max-lg:left-42 max-lg:px-0 max-lg:py-0 lg:right-5 lg:bottom-5" />}
            </section>
          )
        })}
      </main>

      <Guide journey={journeyId} />
    </>
  )
}
