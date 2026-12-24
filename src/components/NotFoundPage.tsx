"use client"

import { useEffect } from "react"
import { NextIntlClientProvider, useTranslations } from "next-intl"
import { ArrowLeft } from "lucide-react"

import { TIME_ZONE, type Locale } from "@/constants/locales"
import { useAddressLocale } from "@/hooks/useAddressLocale"
import type { SiteMessages } from "@/i18n/messages"

import LocaleLink from "./LocaleLink"
import SiteFooter from "./SiteFooter"

function NotFoundText() {
  const t = useTranslations("common.notFound")
  return (
    <main className="flex min-h-svh flex-col items-start justify-center gap-5 p-6 lg:p-12">
      <title>{t("pageTitle")}</title>
      <p className="font-mono text-packet">404 Not Found</p>
      <h1 className="font-display text-4xl leading-[1.05] font-bold lg:text-6xl">{t("title")}</h1>
      <p className="max-w-prose leading-relaxed text-ink-soft lg:text-lg">{t("text")}</p>
      <LocaleLink href="/" className="button button-primary">
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("back")}
      </LocaleLink>
      <SiteFooter />
    </main>
  )
}

type NotFoundPageProps = { messages: Record<Locale, { common: Pick<SiteMessages["common"], "notFound" | "footer"> }> }

/** One file answers every unknown address, so the language is chosen in the browser. */
export default function NotFoundPage({ messages }: NotFoundPageProps) {
  const locale = useAddressLocale()

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <NextIntlClientProvider locale={locale} messages={messages[locale] as SiteMessages} timeZone={TIME_ZONE}>
      <NotFoundText />
    </NextIntlClientProvider>
  )
}
