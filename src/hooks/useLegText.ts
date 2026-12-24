import { useTranslations } from "next-intl"

import type { Leg } from "@/engines/ping/probe"

/** Says which message is crossing a link, and what becomes of it. */
export function useLegText() {
  const t = useTranslations("ping-shared.lab")
  return ({ kind, from, to, ttl, lost }: Leg) => ({
    title: t(`messages.${kind}`),
    detail: lost ? t("leg.lost") : t("leg.detail", { from: t(`places.${from}`), to: t(`places.${to}`), ttl }),
  })
}
