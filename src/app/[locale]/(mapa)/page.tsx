import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("inicio")

export default function Home() {
  return <JourneyPage id="pagina" />
}
