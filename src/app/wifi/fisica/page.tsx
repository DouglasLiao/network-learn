import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import CoverageLab from "@/components/wifi/CoverageLab"
import { COVERAGE_TABS } from "@/content/wifi/coverage-tabs"

export const metadata: Metadata = {
  title: "Wi-Fi: alcance, paredes e canais",
  description: "Ande por uma casa, compare 2,4, 5 e 6 GHz e veja paredes e vizinhos mudarem a velocidade.",
}

export default function WifiPhysicalPage() {
  return <LessonPage id="wifi-fisica">{(missions) => <CoverageLab missions={missions} tabs={COVERAGE_TABS} />}</LessonPage>
}
