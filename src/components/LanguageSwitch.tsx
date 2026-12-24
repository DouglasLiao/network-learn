import { useLocale, useTranslations } from "next-intl"

import { LOCALE_NAMES, LOCALES } from "@/constants/locales"
import { localizedPath } from "@/lib/addresses"

type LanguageSwitchProps = {
  /** This page, without the language, and the stop to keep. */
  path: string
  className?: string
}

/**
 * The same page in the other language. Plain links, so that a new document opens: a router that has seen both languages
 * takes `/ping` for the home page of a language called "ping", and asks the server for what does not exist.
 */
export default function LanguageSwitch({ path, className = "" }: LanguageSwitchProps) {
  const t = useTranslations("common.language")
  const current = useLocale()

  return (
    <nav aria-label={t("label")} className={className}>
      <ul className="flex">
        {LOCALES.map((locale) => (
          <li key={locale} className="not-first:-ml-0.5">
            <a
              href={localizedPath(locale, path)}
              hrefLang={locale}
              lang={locale}
              aria-current={locale === current ? "page" : undefined}
              // Over the map, the other language needs a background of its own.
              className={`button mode-button min-w-10 ${locale === current ? "" : "bg-panel"}`}
            >
              <span aria-hidden="true">{LOCALE_NAMES[locale].short}</span>
              <span className="sr-only">{LOCALE_NAMES[locale].name}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
