import LessonPage from "@/components/lesson/LessonPage"
import GatewayLab from "@/components/vpn/GatewayLab"
import { gatewayTabs } from "@/content/vpn/gateway-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-seguranca")

export default async function VpnSecurityPage() {
  const tabs = await gatewayTabs()
  return (
    <LessonPage id="vpn-seguranca" theme="vpn-gateway">
      {(missions) => <GatewayLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
