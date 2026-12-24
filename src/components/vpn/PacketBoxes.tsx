import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { ESP_BYTES } from "@/constants/vpn"
import type { Envelope } from "@/engines/vpn/tunnel"

const strong = (text: ReactNode) => <strong className="text-ink">{text}</strong>

const Route = ({ label, from, to }: { label: string, from: string, to: string }) => (
  <p className="flex flex-wrap justify-between gap-x-3">
    <span className="text-ink-soft">{label}</span>
    <span className="font-mono text-xs leading-5">
      {from} → {to}
    </span>
  </p>
)

/** The packet on the wire, with one box inside the other when it travels in the tunnel. */
export default function PacketBoxes({ outer, inner, bytes }: Envelope) {
  const t = useTranslations("vpn-tunnel.lab.boxes")
  const original = (
    <div className="border-2 border-packet px-2 py-1">
      <Route label={t("original")} {...inner} />
    </div>
  )
  return (
    <div className="min-h-26 text-sm">
      {outer ? (
        <div className="border-2 border-layer-network px-2 py-1">
          <Route label={t("outer")} {...outer} />
          <div className="mt-1 border-2 border-dashed border-layer-link px-2 pt-0.5 pb-1.5">
            <p className="mb-0.5 text-xs text-ink-soft">{t("sealed")}</p>
            {original}
          </div>
        </div>
      ) : (
        original
      )}
      <p className="mt-1 text-xs text-ink-soft">
        {t.rich(outer ? "wrappedSize" : "plainSize", { strong, bytes, header: ESP_BYTES.ip })}
      </p>
    </div>
  )
}
