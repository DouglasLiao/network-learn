"use client"

import { useTranslations } from "next-intl"
import { ArrowDown, ArrowUp } from "lucide-react"

import { useStopSteps } from "@/hooks/useStopSteps"

type StopArrowsProps = { ids: readonly string[], active: number }

/** Previous and next stop, for small screens, where the text covers much of the area that a finger would scroll. */
export default function StopArrows({ ids, active }: StopArrowsProps) {
  const t = useTranslations("common.journey")
  const go = useStopSteps(ids, active)
  const arrows = [
    { step: -1, label: t("previous"), icon: ArrowUp, ended: active === 0 },
    { step: 1, label: t("next"), icon: ArrowDown, ended: active === ids.length - 1 },
  ] as const

  return (
    <nav aria-label={t("arrows")} className="fixed bottom-3 left-3 z-20 flex gap-2 lg:hidden">
      {arrows.map(({ step, label, icon: Icon, ended }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          // Not `disabled`, which would drop the focus of who arrives at the end by keyboard.
          aria-disabled={ended}
          onClick={(event) => go(step, event.timeStamp)}
          className="button size-11 touch-manipulation bg-panel p-0"
        >
          <Icon aria-hidden="true" className="size-5" />
        </button>
      ))}
    </nav>
  )
}
