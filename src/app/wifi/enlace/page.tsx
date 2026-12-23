import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import JoinLab from "@/components/wifi/JoinLab"
import { JOIN_TABS } from "@/content/wifi/join-tabs"

export const metadata: Metadata = {
  title: "Wi-Fi: associação e chave WPA2",
  description: "Entre numa rede sem fio, siga o aperto de mão de quatro vias e veja por que uma senha fraca é descoberta.",
}

export default function WifiLinkPage() {
  return <LessonPage id="wifi-enlace">{(missions) => <JoinLab missions={missions} tabs={JOIN_TABS} />}</LessonPage>
}
