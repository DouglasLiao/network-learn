import type { Metadata } from "next"

import JourneyPage from "@/components/journey/JourneyPage"

export const metadata: Metadata = {
  title: "A jornada de um ping",
  description: "Acompanhe um ping até o servidor e de volta: uma mensagem que não usa porta, TCP nem programa.",
}

export default function PingJourney() {
  return <JourneyPage id="ping" />
}
