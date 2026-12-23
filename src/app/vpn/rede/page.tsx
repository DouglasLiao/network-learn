import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import TunnelLab from "@/components/vpn/TunnelLab"
import { TUNNEL_TABS } from "@/content/vpn/tunnel-tabs"

export const metadata: Metadata = {
  title: "VPN: simulador de túnel",
  description: "Mande pacotes por dentro e por fora de uma VPN e compare os endereços que cada um vê.",
}

export default function VpnNetworkPage() {
  return <LessonPage id="vpn-rede">{(missions) => <TunnelLab missions={missions} tabs={TUNNEL_TABS} />}</LessonPage>
}
