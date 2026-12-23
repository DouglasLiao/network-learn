import type { Metadata, Viewport } from "next"
import "@fontsource/barlow/400.css"
import "@fontsource/barlow-condensed/600.css"
import "@fontsource/barlow-condensed/700.css"
import "@fontsource/jetbrains-mono/400.css"
import "@fontsource/jetbrains-mono/700.css"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Redes Interativas", template: "%s | Redes Interativas" },
  description: "Acompanhe um pacote pela rede, da requisição no navegador até o servidor, camada por camada.",
}

export const viewport: Viewport = { themeColor: "#13212c" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="antialiased">
      <body>{children}</body>
    </html>
  )
}
