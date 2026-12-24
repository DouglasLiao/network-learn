import LessonPage from "@/components/lesson/LessonPage"
import NamesLab from "@/components/vpn/NamesLab"
import { namesTabs } from "@/content/vpn/names-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-aplicacao")

export default async function VpnApplicationPage() {
  const tabs = await namesTabs()
  return (
    <LessonPage id="vpn-aplicacao" theme="vpn-names">
      {(missions) => <NamesLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
