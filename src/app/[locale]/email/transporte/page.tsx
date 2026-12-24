import RelayLab from "@/components/email/RelayLab"
import LessonPage from "@/components/lesson/LessonPage"
import { relayTabs } from "@/content/email/relay-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-transporte")

export default async function EmailTransportPage() {
  const tabs = await relayTabs()
  return (
    <LessonPage id="email-transporte" theme="email-relay">
      {(missions) => <RelayLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
