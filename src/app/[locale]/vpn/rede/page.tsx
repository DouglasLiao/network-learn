import LessonPage from "@/components/lesson/LessonPage"
import TunnelLab from "@/components/vpn/TunnelLab"
import { tunnelTabs } from "@/content/vpn/tunnel-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-rede")

export default async function VpnNetworkPage() {
  const tabs = await tunnelTabs()
  return (
    <LessonPage id="vpn-rede" theme="vpn-tunnel">
      {(missions) => <TunnelLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
