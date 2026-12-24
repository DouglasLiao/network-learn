import LessonPage from "@/components/lesson/LessonPage"
import DhcpLab from "@/components/wifi/DhcpLab"
import { DHCP_TABS } from "@/content/wifi/dhcp-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-rede")

export default function WifiNetworkPage() {
  return <LessonPage id="wifi-rede">{(missions) => <DhcpLab missions={missions} tabs={DHCP_TABS} />}</LessonPage>
}
