import { useTranslations } from "next-intl"

import { SEALED_LOGIN } from "@/constants/security"

/** What someone in the middle of the way can read from the visitor's login. */
export default function SpyView({ encrypted }: { encrypted: boolean }) {
  const t = useTranslations("security.lab.spy")
  return (
    <>
      <h2 className="font-display text-lg font-semibold">{t("title")}</h2>
      <pre
        tabIndex={0}
        role="region"
        aria-label={t("packet")}
        className="mt-2 h-38 overflow-auto bg-night p-2 font-mono text-xs leading-4"
      >
        {encrypted ? `${t("https")}\n\n${SEALED_LOGIN}` : t("http")}
      </pre>
      <p aria-live="polite" className="mt-2 text-sm text-ink-soft">
        {t(encrypted ? "encrypted" : "plain")}
      </p>
    </>
  )
}
