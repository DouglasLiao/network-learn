import { MESSAGES, type MessageKind } from "@/constants/ping"
import { cssColor } from "@/lib/colors"

/** What goes inside what. A ping has no transport header, and the gap says so. */
export default function MessageStack({ kind, ttl }: { kind: MessageKind, ttl: number }) {
  const { inside } = MESSAGES[kind]
  const usesTcp = inside.startsWith("TCP")
  const present = "px-2 py-1.5 font-bold text-panel"

  return (
    <ul aria-label="O que vai no cabo" className="flex flex-wrap gap-1 text-center font-mono text-xs">
      <li className={present} style={{ backgroundColor: cssColor("layer-link") }}>
        Ethernet
      </li>
      <li className={present} style={{ backgroundColor: cssColor("layer-network") }}>{`IP, TTL ${ttl}`}</li>
      {!usesTcp && (
        <li className="border border-dashed border-ink-muted/50 px-2 py-1.5 text-ink-muted">sem TCP nem UDP</li>
      )}
      <li className={present} style={{ backgroundColor: cssColor(usesTcp ? "layer-transport" : "packet") }}>
        {inside}
      </li>
    </ul>
  )
}
