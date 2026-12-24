import { useTranslations } from "next-intl"

import { MESSAGES, type MessageKind } from "@/constants/ping"
import { cssColor } from "@/lib/colors"

/** What goes inside what. A ping has no transport header, and the gap says so. */
export default function MessageStack({ kind, ttl }: { kind: MessageKind, ttl: number }) {
  const t = useTranslations("ping-path.lab.stack")
  const usesTcp = MESSAGES[kind].protocol === "tcp"
  const present = "px-2 py-1.5 font-bold text-panel"

  return (
    <ul aria-label={t("label")} className="flex flex-wrap gap-1 text-center font-mono text-xs">
      <li className={present} style={{ backgroundColor: cssColor("layer-link") }}>
        Ethernet
      </li>
      <li className={present} style={{ backgroundColor: cssColor("layer-network") }}>{`IP, TTL ${ttl}`}</li>
      {!usesTcp && (
        <li className="border border-dashed border-ink-muted/50 px-2 py-1.5 text-ink-muted">{t("noTransport")}</li>
      )}
      <li className={present} style={{ backgroundColor: cssColor(usesTcp ? "layer-transport" : "packet") }}>
        {t(`inside.${kind}`)}
      </li>
    </ul>
  )
}
