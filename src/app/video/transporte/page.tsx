import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import FetchLab from "@/components/video/FetchLab"
import { FETCH_TABS } from "@/content/video/fetch-tabs"

export const metadata: Metadata = {
  title: "Vídeo: simulador de conexões",
  description: "Baixe o mesmo vídeo com conexões, distâncias e partes diferentes e compare o uso da rede.",
}

export default function VideoTransportPage() {
  return <LessonPage id="video-transporte">{(missions) => <FetchLab missions={missions} tabs={FETCH_TABS} />}</LessonPage>
}
