import ExchangerLab from "@/components/email/ExchangerLab"
import LessonPage from "@/components/lesson/LessonPage"
import { routeTabs } from "@/content/email/route-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-rede")

export default async function EmailNetworkPage() {
  const tabs = await routeTabs()
  return (
    <LessonPage id="email-rede" theme="email-route">
      {(missions) => <ExchangerLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
