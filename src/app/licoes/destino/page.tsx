import type { Metadata } from "next"

import ArrivalLab from "@/components/arrival/ArrivalLab"
import LessonPage from "@/components/lesson/LessonPage"

import { ARRIVAL_TABS } from "./content"

export const metadata: Metadata = {
  title: "Destino: inspeção de pacotes | Redes Interativas",
  description: "Faça o papel do servidor: abra cada camada do pacote e descubra o que está errado.",
}

export default function ArrivalPage() {
  return (
    <LessonPage id="destino" tagline="Faça o papel do servidor e abra camada por camada.">
      {(missions) => <ArrivalLab missions={missions} tabs={ARRIVAL_TABS} />}
    </LessonPage>
  )
}
