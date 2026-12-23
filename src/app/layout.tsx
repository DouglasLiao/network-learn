import type { Metadata, Viewport } from "next"
import "@fontsource/barlow/400.css"
import "@fontsource/barlow-condensed/600.css"
import "@fontsource/barlow-condensed/700.css"
import "@fontsource/jetbrains-mono/400.css"
import "@fontsource/jetbrains-mono/700.css"
import "./globals.css"

/** SITE_URL is for a custom domain; Vercel provides its own production address. Both are read at build time. */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env
const siteUrl =
  SITE_URL || (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Redes Interativas", template: "%s | Redes Interativas" },
  description: "Acompanhe um pacote pela rede, da requisição no navegador até o servidor, camada por camada.",
  // Resolved against the address of each page.
  alternates: { canonical: "./" },
  // Title and description come from each page, and the picture from opengraph-image.png.
  openGraph: { type: "website", locale: "pt_BR", siteName: "Redes Interativas", url: "./" },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = { themeColor: "#13212c" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="antialiased">
      <body>{children}</body>
    </html>
  )
}
