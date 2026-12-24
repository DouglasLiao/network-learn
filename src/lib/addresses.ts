import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/constants/locales"

/** Address of a page in a language: `/ping` in Portuguese is `/en/ping` in English. */
export function localizedPath(locale: Locale, path: string) {
  if (locale === DEFAULT_LOCALE) return path
  // `/` alone, or before a hash, would leave a slash that the server redirects.
  return `/${locale}${path.replace(/^\/(?=#|$)/, "")}`
}

/** Language of an address, whether or not there is a page there. */
export function localeOf(pathname: string): Locale {
  const [, first] = pathname.split("/")
  return LOCALES.find((locale) => locale === first) ?? DEFAULT_LOCALE
}
