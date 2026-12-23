import type { Metadata } from "next"

import ArrivalLab from "@/components/arrival/ArrivalLab"
import LessonPage from "@/components/lesson/LessonPage"
import { ARRIVAL_TABS } from "@/content/arrival/tabs"

export const metadata: Metadata = {
  title: "Destino no caminho do vídeo",
  description: "Abra os cabeçalhos de um pacote que chegou e veja quanto tempo cada etapa toma.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/destino" },
}

export default function VideoArrivalPage() {
  return <LessonPage id="video-destino">{(missions) => <ArrivalLab missions={missions} tabs={ARRIVAL_TABS} />}</LessonPage>
}
