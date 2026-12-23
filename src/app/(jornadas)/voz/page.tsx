import type { Metadata } from "next"

import JourneyPage from "@/components/journey/JourneyPage"

export const metadata: Metadata = {
  title: "A jornada de uma chamada de voz",
  description: "Acompanhe uma ligação pela internet: o convite que faz tocar e a voz que segue em frente, mesmo com perdas.",
}

export default function VoiceJourney() {
  return <JourneyPage id="voz" />
}
