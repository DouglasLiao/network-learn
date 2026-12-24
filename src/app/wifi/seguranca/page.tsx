import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import PrivacyLab from "@/components/wifi/PrivacyLab"
import { PRIVACY_TABS } from "@/content/wifi/privacy-tabs"

export const metadata: Metadata = {
  title: "Wi-Fi: WPA2, WPA3 e a rede falsa",
  description: "Veja o que uma gravação antiga revela quando a senha vaza, e como o HTTPS resiste a uma rede com nome falso.",
}

export default function WifiSecurityPage() {
  return <LessonPage id="wifi-seguranca">{(missions) => <PrivacyLab missions={missions} tabs={PRIVACY_TABS} />}</LessonPage>
}
