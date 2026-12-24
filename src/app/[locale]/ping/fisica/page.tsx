import LessonPage from "@/components/lesson/LessonPage"
import TripLab from "@/components/ping/TripLab"
import { tripTabs } from "@/content/ping/trip-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-fisica")

export default async function PingPhysicalPage() {
  const tabs = await tripTabs()

  return (
    <LessonPage id="ping-fisica" theme="ping-trip">
      {(missions) => <TripLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
