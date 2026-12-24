import { useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import { REPLY_TTL, TARGET_ADDRESSES } from "@/constants/ping"
import type { Leg } from "@/engines/ping/probe"
import { useLegText } from "@/hooks/useLegText"
import type { Attempt } from "@/hooks/usePing"
import { useTargetName } from "@/hooks/useTargetName"

/** What came back from an attempt, and what it means. */
function AttemptText({ attempt: { outcome, method, target, ttl } }: { attempt: Attempt }) {
  const t = useTranslations("ping-path.lab.events")
  const places = useTranslations("ping-shared.lab.places")
  const nameOf = useTargetName()

  switch (outcome.result) {
    case "silence": {
      const event = method === "tcp" ? "portSilence" : "silence"
      return <EventText name={t(`${event}.title`)} detail={t(`${event}.detail`)} />
    }
    case "exceeded":
      return (
        <EventText name={t("exceeded.title", { place: places(outcome.from) })} detail={t("exceeded.detail", { ttl })} />
      )
    case "unreachable":
      return (
        <EventText
          name={t("unreachable.title")}
          detail={t("unreachable.detail", { address: TARGET_ADDRESSES[target] })}
        />
      )
    case "answered":
      return method === "tcp" ? (
        <EventText name={t("open.title")} detail={t("open.detail", { target: nameOf(target) })} />
      ) : (
        <EventText
          name={t("answered.title", { target: nameOf(target) })}
          detail={t("answered.detail", { ttl: outcome.ttl, routers: REPLY_TTL - outcome.ttl })}
        />
      )
  }
}

type PingEventProps = {
  /** Message on its way, if any. */
  current: Leg | undefined
  /** Latest attempt that ended. */
  last: Attempt | undefined
  tracing: boolean
}

export default function PingEvent({ current, last, tracing }: PingEventProps) {
  const t = useTranslations("ping-path.lab.events")
  const legText = useLegText()

  if (current) {
    const { title, detail } = legText(current)
    return <EventText name={title} detail={detail} />
  }
  if (last) return <AttemptText attempt={last} />
  const event = tracing ? "readyToTrace" : "ready"
  return <EventText name={t(`${event}.title`)} detail={t(`${event}.detail`)} />
}
