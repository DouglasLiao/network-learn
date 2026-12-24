import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import SiteFooter from "@/components/SiteFooter"

export const metadata: Metadata = { title: "Página não encontrada" }

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-start justify-center gap-5 p-6 lg:p-12">
      <p className="font-mono text-packet">404 Not Found</p>
      <h1 className="font-display text-4xl leading-[1.05] font-bold lg:text-6xl">Este endereço não leva a lugar nenhum</h1>
      <p className="max-w-prose leading-relaxed text-ink-soft lg:text-lg">
        O pacote chegou ao servidor e o pedido foi entendido, mas não existe página aqui. É exatamente o que o código 404
        diz.
      </p>
      <Link href="/" className="button button-primary">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar à jornada
      </Link>
      <SiteFooter />
    </main>
  )
}
