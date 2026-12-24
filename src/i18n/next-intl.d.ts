import type { Locale } from "@/constants/locales"

import type { SiteMessages } from "./messages"

/** Makes the editor and the build refuse a key that does not exist. */
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale
    Messages: SiteMessages
  }
}
