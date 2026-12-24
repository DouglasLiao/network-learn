import RelayLab from "@/components/email/RelayLab"
import LessonPage from "@/components/lesson/LessonPage"
import { RELAY_TABS } from "@/content/email/relay-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-transporte")

export default function EmailTransportPage() {
  return <LessonPage id="email-transporte">{(missions) => <RelayLab missions={missions} tabs={RELAY_TABS} />}</LessonPage>
}
