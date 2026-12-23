import { HEADERS, type HeaderId } from "@/content/lessons"
import { cssColor } from "@/lib/colors"

/** The message as it is at this stop: headers present are filled, the others are empty slots. */
export default function HeaderStrip({ headers }: { headers: readonly HeaderId[] }) {
  return (
    <figure className="mt-6">
      <figcaption className="mb-2 text-sm text-ink-muted">A mensagem neste ponto</figcaption>
      <ul className="flex gap-1 font-mono text-xs">
        {HEADERS.map(({ id, label, color }) => {
          const present = headers.includes(id)
          return (
            <li
              key={id}
              style={present ? { backgroundColor: cssColor(color) } : undefined}
              className={`flex-1 px-2 py-2 text-center ${
                present ? "font-bold text-panel" : "border border-dashed border-ink-muted/50 text-ink-muted"
              }`}
            >
              {label}
              {!present && <span className="sr-only"> (ausente)</span>}
            </li>
          )
        })}
        <li className="flex-[1.6] bg-packet px-2 py-2 text-center font-bold text-panel">HTTP</li>
      </ul>
    </figure>
  )
}
