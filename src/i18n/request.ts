import { locale as rootLocale } from "next/root-params"
import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"

import { DEFAULT_LOCALE, LOCALES, TIME_ZONE } from "@/constants/locales"

import { loadMessages } from "./messages"

/** Messages for the server. The language comes from the address, never from headers, so every page stays static. */
export default getRequestConfig(async () => {
  const requested = await rootLocale()
  const locale = hasLocale(LOCALES, requested) ? requested : DEFAULT_LOCALE
  return {
    locale,
    messages: await loadMessages(locale),
    timeZone: TIME_ZONE,
    // Every page is static, so a missing text stops the build instead of reaching a reader.
    onError(error) {
      throw error
    },
  }
})
