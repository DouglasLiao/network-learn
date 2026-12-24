import LessonPage from "@/components/lesson/LessonPage"
import GatewayLab from "@/components/vpn/GatewayLab"
import { GATEWAY_TABS } from "@/content/vpn/gateway-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-seguranca")

export default function VpnSecurityPage() {
  return <LessonPage id="vpn-seguranca">{(missions) => <GatewayLab missions={missions} tabs={GATEWAY_TABS} />}</LessonPage>
}
