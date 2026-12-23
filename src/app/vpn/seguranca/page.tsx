import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import GatewayLab from "@/components/vpn/GatewayLab"
import { GATEWAY_TABS } from "@/content/vpn/gateway-tabs"

export const metadata: Metadata = {
  title: "VPN: simulador de ESP",
  description: "Altere, repita e atrase pacotes e veja o que o gateway de uma VPN recusa.",
}

export default function VpnSecurityPage() {
  return <LessonPage id="vpn-seguranca">{(missions) => <GatewayLab missions={missions} tabs={GATEWAY_TABS} />}</LessonPage>
}
