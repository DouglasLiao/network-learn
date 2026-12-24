import type { Locale } from "@/constants/locales"
import type common from "@/messages/pt-BR/common.json"
import type pages from "@/messages/pt-BR/pages.json"

/** One namespace per file of `src/messages/<locale>`. Portuguese is the reference for the types. */
export type SiteMessages = { common: typeof common, pages: typeof pages }

export async function loadMessages(locale: Locale): Promise<SiteMessages> {
  const [{ default: common }, { default: pages }] = await Promise.all([
    import(`@/messages/${locale}/common.json`),
    import(`@/messages/${locale}/pages.json`),
  ])
  return { common, pages }
}
