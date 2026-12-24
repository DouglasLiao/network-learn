import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"

import { DEFAULT_LOCALE, LOCALE_NAMES, LOCALES } from "@/constants/locales"
import { SHARE_IMAGE_SIZE, SHARE_IMAGES } from "@/constants/site"
import { journeyOf } from "@/content/journeys"
import { localizedPath } from "@/lib/addresses"

import type { SiteMessages } from "./messages"

/** Title, description and addresses of the page of a stop: its lesson, or its journey when it is the start of one. */
export async function pageMetadata(stop: keyof SiteMessages["pages"]): Promise<Metadata> {
  const locale = await getLocale()
  const site = await getTranslations("common.site")
  const pages = await getTranslations("pages")
  const journey = journeyOf(stop)
  const path = journey.stops.find(({ id }) => id === stop)?.explore?.href ?? journey.href
  const url = localizedPath(locale, path)

  return {
    // The home page is called like the site, whose name goes after the others.
    title: stop === "inicio" ? { absolute: pages("inicio.title") } : pages(`${stop}.title`),
    description: pages(`${stop}.description`),
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(LOCALES.map((one) => [one, localizedPath(one, path)])),
        "x-default": localizedPath(DEFAULT_LOCALE, path),
      },
    },
    // Title and description are filled in from the ones above.
    openGraph: {
      type: "website",
      locale: LOCALE_NAMES[locale].openGraph,
      siteName: site("name"),
      url,
      images: { url: SHARE_IMAGES[locale], ...SHARE_IMAGE_SIZE, alt: site("shareAlt") },
    },
  }
}
