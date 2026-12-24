import LessonPage from "@/components/lesson/LessonPage"
import DhcpLab from "@/components/wifi/DhcpLab"
import { dhcpTabs } from "@/content/wifi/dhcp-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-rede")

export default async function WifiNetworkPage() {
  const tabs = await dhcpTabs()
  return (
    <LessonPage id="wifi-rede" theme="wifi-dhcp">
      {(missions) => <DhcpLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
