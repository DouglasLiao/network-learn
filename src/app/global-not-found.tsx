import type { Metadata, Viewport } from "next"

import NotFoundPage from "@/components/NotFoundPage"
import { DEFAULT_LOCALE, type Locale } from "@/constants/locales"
import { ICON, THEME_COLOR } from "@/constants/site"
import { loadMessages } from "@/i18n/messages"
import "./fonts"

const textsOf = async (locale: Locale) => {
  const { common } = await loadMessages(locale)
  return { common: { notFound: common.notFound, footer: common.footer } }
}

/** The title depends on the language, so the page writes it. */
export const metadata: Metadata = { icons: { icon: ICON } }

export const viewport: Viewport = { themeColor: THEME_COLOR }

/** For every address without a page. It replaces the whole document, layout included. */
export default async function GlobalNotFound() {
  const messages = { "pt-BR": await textsOf("pt-BR"), en: await textsOf("en") }

  return (
    <html lang={DEFAULT_LOCALE} className="antialiased">
      <body>
        <NotFoundPage messages={messages} />
      </body>
    </html>
  )
}
