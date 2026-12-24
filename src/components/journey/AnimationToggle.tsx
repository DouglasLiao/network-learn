"use client"

import { useTranslations } from "next-intl"
import { Pause, Play } from "lucide-react"

import { useMapAnimation } from "@/hooks/useMapAnimation"
import { setMapAnimated } from "@/lib/map-animation"

/** Stops or starts what moves in the map. Outside the panel, so it stays when the text is hidden. */
export default function AnimationToggle({ className }: { className: string }) {
  const t = useTranslations("common.journey")
  const animated = useMapAnimation()
  const Icon = animated ? Pause : Play
  const label = t(animated ? "stopAnimation" : "startAnimation")

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setMapAnimated(!animated)}
      className={`button touch-manipulation bg-panel p-0 ${className}`}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  )
}
