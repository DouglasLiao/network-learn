import LessonPage from "@/components/lesson/LessonPage"
import TunnelLab from "@/components/vpn/TunnelLab"
import { TUNNEL_TABS } from "@/content/vpn/tunnel-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-rede")

export default function VpnNetworkPage() {
  return <LessonPage id="vpn-rede">{(missions) => <TunnelLab missions={missions} tabs={TUNNEL_TABS} />}</LessonPage>
}
