import { useTranslations } from "next-intl"

import { HEADERS, type HeaderId, type PayloadId } from "@/content/lessons"
import { cssColor } from "@/lib/colors"

type HeaderStripProps = {
  headers: readonly HeaderId[]
  /** Headers that this journey never uses. */
  skipped: readonly HeaderId[]
  names?: Partial<Record<HeaderId, string>>
  /** What the headers carry. */
  payload: PayloadId
}

/** The message as it is at this stop: headers present are filled, the others are empty slots. */
export default function HeaderStrip({ headers, skipped, names, payload }: HeaderStripProps) {
  const t = useTranslations("common")
  return (
    <figure className="mt-6">
      <figcaption className="mb-2 text-sm text-ink-muted">{t("journey.message")}</figcaption>
      <ul className="flex gap-1 font-mono text-xs">
        {HEADERS.map(({ id, label: usual, color }) => {
          const label = names?.[id] ?? usual
          const present = headers.includes(id)
          return (
            <li
              key={id}
              style={present ? { backgroundColor: cssColor(color) } : undefined}
              className={`flex-1 px-2 py-2 text-center ${
                present ? "font-bold text-panel" : "border border-dashed border-ink-muted/50 text-ink-muted"
              }`}
            >
              {skipped.includes(id) ? <s>{label}</s> : label}
              {!present && <span className="sr-only">{` ${t(skipped.includes(id) ? "journey.unused" : "journey.absent")}`}</span>}
            </li>
          )
        })}
        <li className="flex-[1.6] bg-packet px-2 py-2 text-center font-bold text-panel">{t(`payloads.${payload}`)}</li>
      </ul>
    </figure>
  )
}
