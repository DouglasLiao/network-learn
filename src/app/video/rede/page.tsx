import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import CopiesLab from "@/components/video/CopiesLab"
import { COPIES_TABS } from "@/content/video/copies-tabs"

export const metadata: Metadata = {
  title: "Vídeo: simulador de CDN",
  description: "Peça filmes a servidores em várias cidades e veja o DNS, as cópias e a origem trabalharem.",
}

export default function VideoNetworkPage() {
  return <LessonPage id="video-rede">{(missions) => <CopiesLab missions={missions} tabs={COPIES_TABS} />}</LessonPage>
}
