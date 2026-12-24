import type { Metadata, Viewport } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getLocale, getMessages, getTranslations } from "next-intl/server"

import { LOCALES } from "@/constants/locales"
import { ICON, LOCAL_SITE_URL, THEME_COLOR } from "@/constants/site"
import type { SiteMessages } from "@/i18n/messages"
import "../fonts"

/** SITE_URL is for a custom domain; Vercel provides its own production address. Both are read at build time. */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env
const siteUrl =
  SITE_URL || (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : LOCAL_SITE_URL)

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }))

/** The rest comes from each page. See `src/i18n/page-metadata.ts`. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common.site")
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("name"), template: `%s | ${t("name")}` },
    icons: { icon: ICON },
    twitter: { card: "summary_large_image" },
  }
}

export const viewport: Viewport = { themeColor: THEME_COLOR }

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const { common } = await getMessages()

  return (
    <html lang={await getLocale()} data-scroll-behavior="smooth" className="antialiased">
      <body>
        {/* Only what every page uses goes to the browser. Each lesson adds its own messages. */}
        <NextIntlClientProvider messages={{ common } as SiteMessages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  )
}
