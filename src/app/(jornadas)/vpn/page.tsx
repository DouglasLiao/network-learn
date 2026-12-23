import type { Metadata } from "next"

import JourneyPage from "@/components/journey/JourneyPage"

export const metadata: Metadata = {
  title: "A jornada de uma VPN",
  description: "Acompanhe um pacote que viaja dentro de outro, do Wi-Fi de um café até um servidor interno da empresa.",
}

export default function VpnJourney() {
  return <JourneyPage id="vpn" />
}
