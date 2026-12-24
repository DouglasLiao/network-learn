import { useTranslations } from "next-intl"

import type { Report } from "@/engines/email/authentication"

/** The lines that a reader finds under "show original". */
export default function LetterHeaders({ report }: { report: Report | null }) {
  const t = useTranslations("email-identity.lab.headers")
  if (!report) return <p className="text-sm text-ink-muted">{t("empty")}</p>
  const { letter, spf, dkim, passed } = report
  const lines = [
    ["Return-Path", `<ana@${letter.envelope}>`],
    ["Received", t("from", { ip: letter.ip })],
    ["Authentication-Results", `spf=${spf.result} dkim=${dkim.result} dmarc=${passed ? "pass" : "fail"}`],
    ["DKIM-Signature", letter.signature ? `d=${letter.signature.domain}` : t("none")],
    ["From", `Ana <ana@${letter.author}>`],
  ]
  return (
    <dl className="space-y-1 font-mono text-xs">
      {lines.map(([name, value]) => (
        <div key={name}>
          <dt className="inline text-ink-muted">{name}: </dt>
          <dd className="inline break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
