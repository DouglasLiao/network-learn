import { useTranslations } from "next-intl"
import { Check, X } from "lucide-react"

import { TAGS } from "@/content/rich"
import type { Check as DomainCheck, Report } from "@/engines/email/authentication"

import { describeAlignment } from "./describe-identity"

const COLUMNS = ["proof", "domain", "result", "aligned"] as const

function Row({ name, looksAt, check }: { name: string, looksAt: string, check: DomainCheck | undefined }) {
  const t = useTranslations("email-identity.lab.table")
  const alignment = check && describeAlignment(check)
  const good = check?.result === "pass" && check.aligned
  const Icon = good ? Check : X
  return (
    <tr className="border-t border-ink/15">
      <th scope="row" className="py-1 pr-2 text-left font-semibold">
        {name}
        <span className="text-xs font-normal text-ink-muted max-sm:block sm:ml-2">{looksAt}</span>
      </th>
      <td className="font-mono text-xs">{check?.domain ?? "–"}</td>
      <td>
        {check ? (
          <span className={`flex items-center gap-1.5 ${check.result === "pass" ? "text-done" : "text-danger-soft"}`}>
            <Icon aria-hidden="true" className="size-4 max-sm:hidden" />
            {t(`results.${check.result}`)}
          </span>
        ) : (
          "–"
        )}
      </td>
      <td>{alignment ? t(alignment) : "–"}</td>
    </tr>
  )
}

/** The two proofs side by side, and what DMARC makes of them. */
export default function CheckTable({ report }: { report: Report | null }) {
  const t = useTranslations("email-identity.lab.table")
  return (
    <>
      <table className="w-full text-sm">
        <caption className="sr-only">{t("caption")}</caption>
        <thead>
          <tr className="text-left text-xs text-ink-soft">
            {COLUMNS.map((id) => (
              <th key={id} scope="col" className="font-normal">
                {t(`columns.${id}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <Row name="SPF" looksAt={t("looksAt.spf")} check={report?.spf} />
          <Row name="DKIM" looksAt={t("looksAt.dkim")} check={report?.dkim} />
        </tbody>
      </table>
      <p className="mt-1 border-t border-ink/15 pt-1.5 text-sm">
        {report
          ? t.rich(report.passed ? "dmarc.passed" : "dmarc.failed", {
              ...TAGS,
              policy: report.policy,
              outcome: t(`outcomes.${report.verdict}`),
            })
          : t.rich("dmarc.waiting", TAGS)}
      </p>
    </>
  )
}
