import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-inicio")

export default function EmailJourney() {
  return <JourneyPage id="email" />
}
