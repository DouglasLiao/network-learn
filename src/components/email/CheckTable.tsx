import { Check, X } from "lucide-react"

import type { Check as DomainCheck, Report } from "@/engines/email/authentication"

import { describeAlignment, RESULTS, VERDICTS } from "./describe-identity"

function Row({ name, looksAt, check }: { name: string, looksAt: string, check: DomainCheck | undefined }) {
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
            {RESULTS[check.result]}
          </span>
        ) : (
          "–"
        )}
      </td>
      <td>{check ? describeAlignment(check) : "–"}</td>
    </tr>
  )
}

/** The two proofs side by side, and what DMARC makes of them. */
export default function CheckTable({ report }: { report: Report | null }) {
  return (
    <>
      <table className="w-full text-sm">
        <caption className="sr-only">Conferência do remetente</caption>
        <thead>
          <tr className="text-left text-xs text-ink-soft">
            {["Prova", "Domínio", "Resultado", "É o do De?"].map((name) => (
              <th key={name} scope="col" className="font-normal">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <Row name="SPF" looksAt="IP e envelope" check={report?.spf} />
          <Row name="DKIM" looksAt="assinatura" check={report?.dkim} />
        </tbody>
      </table>
      <p className="mt-1 border-t border-ink/15 pt-1.5 text-sm">
        <strong>DMARC:</strong>{" "}
        {report
          ? `${report.passed ? "passou" : `falhou, com política ${report.policy}`}. Destino: ${VERDICTS[report.verdict].toLowerCase()}.`
          : "à espera das provas."}
      </p>
    </>
  )
}
