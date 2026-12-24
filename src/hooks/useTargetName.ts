import { useTranslations } from "next-intl"

import type { TargetId } from "@/constants/ping"

/** Name of a target of the lesson about the network layer. One of them has no owner. */
export function useTargetName() {
  const t = useTranslations("ping-path.lab.targets")
  const shared = useTranslations("ping-shared.lab")
  return (target: TargetId) => (target === "nobody" ? shared("noOwner") : t(target))
}
