import IdentityLab from "@/components/email/IdentityLab"
import LessonPage from "@/components/lesson/LessonPage"
import { IDENTITY_TABS } from "@/content/email/identity-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-seguranca")

export default function EmailSecurityPage() {
  return <LessonPage id="email-seguranca">{(missions) => <IdentityLab missions={missions} tabs={IDENTITY_TABS} />}</LessonPage>
}
