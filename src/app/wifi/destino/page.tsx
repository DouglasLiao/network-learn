import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import DiagnosisLab from "@/components/wifi/DiagnosisLab"
import { DIAGNOSIS_TABS } from "@/content/wifi/diagnosis-tabs"

export const metadata: Metadata = {
  title: "Wi-Fi: conectado, sem internet",
  description: "Faça os testes na ordem certa e descubra o que impede a página de abrir.",
}

export default function WifiArrivalPage() {
  return <LessonPage id="wifi-destino">{(missions) => <DiagnosisLab missions={missions} tabs={DIAGNOSIS_TABS} />}</LessonPage>
}
