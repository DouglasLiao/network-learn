import ExchangerLab from "@/components/email/ExchangerLab"
import LessonPage from "@/components/lesson/LessonPage"
import { ROUTE_TABS } from "@/content/email/route-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-rede")

export default function EmailNetworkPage() {
  return <LessonPage id="email-rede">{(missions) => <ExchangerLab missions={missions} tabs={ROUTE_TABS} />}</LessonPage>
}
