import LessonPage from "@/components/lesson/LessonPage"
import TripLab from "@/components/ping/TripLab"
import { TRIP_TABS } from "@/content/ping/trip-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-fisica")

export default function PingPhysicalPage() {
  return <LessonPage id="ping-fisica">{(missions) => <TripLab missions={missions} tabs={TRIP_TABS} />}</LessonPage>
}
