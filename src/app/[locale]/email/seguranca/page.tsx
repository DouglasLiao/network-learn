import IdentityLab from "@/components/email/IdentityLab"
import LessonPage from "@/components/lesson/LessonPage"
import { identityTabs } from "@/content/email/identity-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-seguranca")

export default async function EmailSecurityPage() {
  const tabs = await identityTabs()
  return (
    <LessonPage id="email-seguranca" theme="email-identity">
      {(missions) => <IdentityLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
