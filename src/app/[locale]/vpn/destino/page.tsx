import LessonPage from "@/components/lesson/LessonPage"
import DoorLab from "@/components/vpn/DoorLab"
import { doorTabs } from "@/content/vpn/door-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-destino")

export default async function VpnArrivalPage() {
  const tabs = await doorTabs()
  return (
    <LessonPage id="vpn-destino" theme="vpn-door">
      {(missions) => <DoorLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
