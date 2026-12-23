import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import DhcpLab from "@/components/wifi/DhcpLab"
import { DHCP_TABS } from "@/content/wifi/dhcp-tabs"

export const metadata: Metadata = {
  title: "Wi-Fi: simulador de DHCP",
  description: "Ligue aparelhos, siga as quatro mensagens do DHCP e descubra o que acontece quando os endereços acabam.",
}

export default function WifiNetworkPage() {
  return <LessonPage id="wifi-rede">{(missions) => <DhcpLab missions={missions} tabs={DHCP_TABS} />}</LessonPage>
}
