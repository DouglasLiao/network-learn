import type { Verdict } from "@/constants/email"
import { isForged, type Check, type CheckResult, type IdentityState, type Report } from "@/engines/email/authentication"

export const VERDICTS: Record<Verdict, string> = { inbox: "Entrada", spam: "Spam", rejected: "Recusada" }
export const RESULTS: Record<CheckResult, string> = { pass: "Passou", fail: "Falhou", none: "Não há" }

function describeForged({ spf, dkim, verdict }: Report) {
  const slipped = [spf, dkim].some(({ result }) => result === "pass")
  if (verdict === "inbox") {
    return {
      title: "A falsa entrou",
      detail: "As provas falharam, mas o domínio da Ana só pede para observar. Publique uma política mais firme.",
    }
  }
  return {
    title: verdict === "spam" ? "A falsa foi para o spam" : "A falsa foi recusada",
    detail: slipped
      ? "Eva provou que é dona do próprio domínio, e não do que a Bia leria. O DMARC notou a diferença."
      : "Eva não tem o endereço nem a chave do domínio da Ana.",
  }
}

function describeHonest({ spf, dkim, verdict, passed }: Report, { forwarded, footer }: IdentityState["settings"]) {
  if (!passed) {
    return {
      title: verdict === "inbox" ? "Entrou, mas sem provas" : verdict === "spam" ? "Honesta, e no spam" : "Honesta, e recusada",
      detail: "O repasse derrubou o SPF, e o rodapé, o DKIM. Uma política firme também atinge quem não fez nada de errado.",
    }
  }
  if (forwarded) {
    return { title: "O DKIM salvou a encaminhada", detail: "O IP é o da faculdade, então o SPF falha. A assinatura viaja com a mensagem e continua valendo." }
  }
  if (footer) {
    return { title: "O SPF salvou a mensagem mudada", detail: "O texto não é mais o que foi assinado, mas ela veio do servidor certo." }
  }
  return {
    title: "Tudo confere",
    detail: spf.result === "pass" && dkim.result === "pass" ? "O IP está na lista, a assinatura vale e o domínio é o que a Bia lê." : "Uma das provas basta.",
  }
}

/** What the server of the recipient concluded about the latest letter, or what there is to try. */
export function describeIdentity({ settings, report }: IdentityState) {
  if (report) {
    if (settings.sender === "ana") return describeHonest(report, settings)
    if (isForged(settings)) return describeForged(report)
    return report.passed
      ? { title: "Entrou, e com razão", detail: "O domínio parecido é mesmo da Eva. O DMARC não lê por você: confira cada letra do endereço." }
      : { title: "Entrou sem provas", detail: "O domínio parecido é da Eva, e ela não pede que ninguém o proteja." }
  }
  return settings.sender === "eva"
    ? { title: "Eva escreve à Bia", detail: "Ela escolhe o que vai no De, no envelope e na assinatura. Envie e veja o que o servidor da Bia conclui." }
    : { title: "Ana escreve à Bia", detail: "Mude o caminho ou o texto e veja que provas sobrevivem." }
}

/** Whether the domain checked is the one that the reader sees, once the check itself passed. */
export const describeAlignment = ({ result, aligned }: Check) => (result === "pass" ? (aligned ? "Sim" : "Não") : "–")
