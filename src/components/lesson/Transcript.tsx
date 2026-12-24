"use client"

import { useEffect, useRef } from "react"
import { useTranslations } from "next-intl"

import type { ColorToken } from "@/constants/colors"
import { cssColor } from "@/lib/colors"

type Line = { speaker: string, text: string, color: ColorToken }

/** A conversation as text, following its last line. */
export default function Transcript({ lines }: { lines: readonly Line[] }) {
  const t = useTranslations("common.lesson")
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [lines.length])

  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">{t("said")}</h2>
      {/* Focusable, so that the keyboard can scroll it. */}
      <ol ref={listRef} tabIndex={0} aria-label={t("said")} className="h-40 overflow-y-auto font-mono text-xs">
        {lines.length === 0 && <li className="text-ink-muted">{t("nothingSaid")}</li>}
        {lines.map(({ speaker, text, color }, i) => (
          <li key={i} className="flex gap-2 border-l-4 py-0.5 pl-2" style={{ borderColor: cssColor(color) }}>
            <span className="w-32 shrink-0 text-ink-muted">{speaker}</span>
            <span className="min-w-0 break-words">{text}</span>
          </li>
        ))}
      </ol>
    </>
  )
}
