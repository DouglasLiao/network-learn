/** Languages of the site. The addresses of the first one have no prefix. */
export const LOCALES = ["pt-BR", "en"] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "pt-BR"

/** `short` is what the switch shows, and `name` what screen readers say, each in its own language. */
export const LOCALE_NAMES: Record<Locale, { short: string, name: string, openGraph: string }> = {
  "pt-BR": { short: "PT", name: "Português", openGraph: "pt_BR" },
  en: { short: "EN", name: "English", openGraph: "en_US" },
}

/** Dates are never shown, but next-intl asks for a time zone so that server and browser agree. */
export const TIME_ZONE = "UTC"
