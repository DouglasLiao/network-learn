import LessonPage from "@/components/lesson/LessonPage"
import StackLab from "@/components/vpn/StackLab"
import { stackTabs } from "@/content/vpn/stack-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-transporte")

export default async function VpnTransportPage() {
  const tabs = await stackTabs()
  return (
    <LessonPage id="vpn-transporte" theme="vpn-stack">
      {(missions) => <StackLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
