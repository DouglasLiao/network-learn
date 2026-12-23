import type { Metadata, Viewport } from "next"
import "@fontsource/barlow/400.css"
import "@fontsource/barlow-condensed/600.css"
import "@fontsource/barlow-condensed/700.css"
import "@fontsource/jetbrains-mono/400.css"
import "@fontsource/jetbrains-mono/700.css"

import { ICON, LOCAL_SITE_URL, SHARE_IMAGE, SITE_NAME, THEME_COLOR } from "@/constants/site"
import "@/styles/globals.css"

/** SITE_URL is for a custom domain; Vercel provides its own production address. Both are read at build time. */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env
const siteUrl =
  SITE_URL || (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : LOCAL_SITE_URL)

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: "Acompanhe um pacote pela rede, da requisição no navegador até o servidor, camada por camada.",
  // Resolved against the address of each page.
  alternates: { canonical: "./" },
  icons: { icon: ICON },
  // Title and description come from each page.
  openGraph: { type: "website", locale: "pt_BR", siteName: SITE_NAME, url: "./", images: SHARE_IMAGE },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = { themeColor: THEME_COLOR }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className="antialiased">
      <body>{children}</body>
    </html>
  )
}
