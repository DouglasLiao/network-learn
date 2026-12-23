import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import PlayerLab from "@/components/video/PlayerLab"
import { PLAYER_TABS } from "@/content/video/player-tabs"

export const metadata: Metadata = {
  title: "Vídeo: simulador de DASH",
  description: "Assista a um vídeo em partes, mude a rede no meio e veja a qualidade e a reserva reagirem.",
}

export default function VideoApplicationPage() {
  return <LessonPage id="video-aplicacao">{(missions) => <PlayerLab missions={missions} tabs={PLAYER_TABS} />}</LessonPage>
}
