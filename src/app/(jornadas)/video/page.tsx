import type { Metadata } from "next"

import JourneyPage from "@/components/journey/JourneyPage"

export const metadata: Metadata = {
  title: "A jornada de um vídeo",
  description: "Acompanhe um filme que chega em partes: quem escolhe a qualidade, de onde ele vem e por que quase nunca trava.",
}

export default function VideoJourney() {
  return <JourneyPage id="video" />
}
