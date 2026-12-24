import { useTranslations } from "next-intl"

import { REQUEST } from "@/engines/ping/echo"

const hex = (byte: number) => byte.toString(16).padStart(2, "0")

/** The request and the reply, byte by byte. What changed stands out in weight and color. */
export default function EchoBytes({ reply }: { reply: Uint8Array }) {
  const t = useTranslations("ping-echo.lab.dump")
  const rows = [
    { name: t("request"), bytes: REQUEST },
    { name: t("reply"), bytes: reply },
  ]

  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">{t("title", { count: REQUEST.length })}</h2>
      <p className="mb-2 text-sm text-ink-soft">{t("highlight")}</p>
      <dl className="space-y-2 bg-night p-2 font-mono text-xs">
        {rows.map(({ name, bytes }) => (
          <div key={name}>
            <dt className="text-ink-muted">{name}</dt>
            <dd className="grid grid-cols-12 text-center">
              {Array.from(bytes, (byte, i) => (
                <span key={i} className={byte === REQUEST[i] ? "" : "bg-packet font-bold text-night"}>
                  {hex(byte)}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
