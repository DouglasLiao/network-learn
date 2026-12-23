"use client"

import { useEffect, useRef } from "react"

import { MAIL_COLORS, MAIL_PLACES } from "@/constants/email"
import type { MailStep } from "@/engines/email/mail"
import { cssColor } from "@/lib/colors"

/** The conversation as text, following its last line. */
export default function Transcript({ steps }: { steps: readonly MailStep[] }) {
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [steps.length])

  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">O que foi dito</h2>
      {/* Focusable, so that the keyboard can scroll it. */}
      <ol ref={listRef} tabIndex={0} aria-label="O que foi dito" className="h-40 overflow-y-auto font-mono text-xs">
        {steps.length === 0 && <li className="text-ink-muted">Nada ainda.</li>}
        {steps.map(({ from, tone, text }, i) => (
          <li key={i} className="flex gap-2 border-l-4 py-0.5 pl-2" style={{ borderColor: cssColor(MAIL_COLORS[tone]) }}>
            <span className="w-32 shrink-0 text-ink-muted">{MAIL_PLACES[from]}</span>
            <span className="min-w-0 break-words">{text}</span>
          </li>
        ))}
      </ol>
    </>
  )
}
