import { useTranslations } from "next-intl"

import { AUTHOR } from "@/constants/site"

const LINK = "underline underline-offset-4 hover:text-ink"

/** Signature of the author. It closes each journey, where the map shows through around it. */
export default function SiteFooter({ className = "" }: { className?: string }) {
  const t = useTranslations("common.footer")
  return (
    <footer className={`pointer-events-auto flex flex-wrap gap-x-4 gap-y-1 bg-panel px-3 py-2 text-sm text-ink-soft ${className}`}>
      <p>
        {t.rich("madeBy", {
          name: AUTHOR.name,
          author: (name) => (
            <a href={AUTHOR.href} className={`font-semibold text-ink ${LINK}`}>
              {name}
            </a>
          ),
        })}
      </p>
      <a href={AUTHOR.linkedIn} className={LINK}>
        LinkedIn
      </a>
      <a href={AUTHOR.source} className={LINK}>
        {t("source")}
      </a>
    </footer>
  )
}
