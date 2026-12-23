import type { Metadata } from "next"

import ArrivalLab from "@/components/arrival/ArrivalLab"
import LessonPage from "@/components/lesson/LessonPage"
import { ARRIVAL_TABS } from "@/content/arrival/tabs"

export const metadata: Metadata = {
  title: "Destino: pacotes e linha do tempo",
  description: "Abra cada camada do pacote e monte a linha do tempo do clique até a página.",
}

export default function ArrivalPage() {
  return (
    <LessonPage id="destino" tagline="Abra o pacote e monte o caminho do clique à página.">
      {(missions) => <ArrivalLab missions={missions} tabs={ARRIVAL_TABS} />}
    </LessonPage>
  )
}
