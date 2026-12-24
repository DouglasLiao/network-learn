"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Eye, EyeOff } from "lucide-react"

import { useHiddenPanel } from "@/hooks/useHiddenPanel"

type StopPanelProps = {
  /** Beside the button. Screen readers still get it while the panel is hidden. */
  heading: ReactNode
  /** Extra control above the button. */
  aside?: ReactNode
  children: ReactNode
}

/** Text of a stop. Hiding it leaves only the button that brings it back, the same element, so that focus stays on it. */
export default function StopPanel({ heading, aside, children }: StopPanelProps) {
  const t = useTranslations("common.journey")
  const { hidden, setHidden } = useHiddenPanel()
  const Icon = hidden ? Eye : EyeOff

  return (
    <div
      className={`pointer-events-auto ${
        hidden
          ? "self-start lg:mt-auto"
          : "w-full border-2 border-ink bg-panel p-5 max-lg:max-h-[56svh] max-lg:overflow-y-auto lg:w-[26rem] lg:p-8"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={hidden ? "sr-only" : undefined}>{heading}</div>
        <div className="flex shrink-0 flex-col gap-2">
          {!hidden && aside}
          <button
            key="toggle"
            type="button"
            onClick={() => setHidden(!hidden)}
            title={hidden ? undefined : t("hidePanel")}
            className={hidden ? "button bg-panel" : "button size-10 p-0"}
          >
            <Icon aria-hidden="true" className={hidden ? "size-4" : "size-5"} />
            <span className={hidden ? undefined : "sr-only"}>{t(hidden ? "showPanel" : "hidePanel")}</span>
          </button>
        </div>
      </div>
      <div hidden={hidden}>{children}</div>
    </div>
  )
}
