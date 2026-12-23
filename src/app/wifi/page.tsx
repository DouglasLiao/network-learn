import type { Metadata } from "next"

import JourneyPage from "@/components/journey/JourneyPage"

export const metadata: Metadata = {
  title: "A jornada de quem entra no Wi-Fi",
  description: "Acompanhe o que acontece antes de ter um endereço: achar a rede, provar que sabe a senha e pedir um IP.",
}

export default function WifiJourney() {
  return <JourneyPage id="wifi" />
}
