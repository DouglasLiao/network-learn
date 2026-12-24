import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-inicio")

export default function VoiceJourney() {
  return <JourneyPage id="voz" />
}
