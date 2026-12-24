import type { Metadata } from "next"

import JourneyPage from "@/components/journey/JourneyPage"

export const metadata: Metadata = {
  title: "A jornada de um e-mail",
  description: "Acompanhe uma mensagem que passa por servidores, espera em filas e chega mesmo com o destinatário desligado.",
}

export default function EmailJourney() {
  return <JourneyPage id="email" />
}
