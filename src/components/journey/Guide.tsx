import { CircleHelp, X } from "lucide-react"

import { GUIDE_ID } from "@/constants/interface"
import { GUIDE } from "@/content/guide"

/** Opens the guide. The browser does the work, so it responds even before hydration. */
export function GuideButton({ className = "", compact = false }: { className?: string, compact?: boolean }) {
  return (
    <button type="button" popoverTarget={GUIDE_ID} className={`button ${className}`}>
      <CircleHelp aria-hidden="true" className="size-4 shrink-0" />
      <span className={compact ? "max-lg:sr-only" : undefined}>Como funciona</span>
    </button>
  )
}

/** Explains the page. A native popover: Escape or a click outside closes it, and focus goes back to the button. */
export default function Guide() {
  return (
    <div id={GUIDE_ID} popover="auto" role="dialog" aria-labelledby={`${GUIDE_ID}-titulo`} className="guide">
      <div className="flex items-start justify-between gap-4">
        <h2 id={`${GUIDE_ID}-titulo`} className="font-display text-3xl leading-tight font-bold">
          Como funciona
        </h2>
        <button
          type="button"
          popoverTarget={GUIDE_ID}
          popoverTargetAction="hide"
          aria-label="Fechar guia"
          className="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      <ul className="mt-5 space-y-4">
        {GUIDE.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-packet" />
            <div>
              <h3 className="font-display text-xl leading-snug font-semibold">{title}</h3>
              <p className="text-ink-soft">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
