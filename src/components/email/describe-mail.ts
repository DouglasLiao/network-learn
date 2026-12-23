import { QUEUE_LIMIT } from "@/constants/email"
import { isQueueFull, type MailState, type MailStep } from "@/engines/email/mail"

const HOUR = 60
const DAY = 24 * HOUR

/** Short time, with at most two units: "2 d 5 h", "1 h 30 min". */
export function formatMinutes(minutes: number) {
  const parts = [
    [Math.floor(minutes / DAY), "d"],
    [Math.floor((minutes % DAY) / HOUR), "h"],
    [minutes % HOUR, "min"],
  ] as const
  const shown = parts.filter(([value]) => value > 0).slice(0, 2)
  return shown.length > 0 ? shown.map(([value, unit]) => `${value} ${unit}`).join(" ") : "0 min"
}

/** Where things stand between two conversations. */
export function describeMail(mail: MailState, said: readonly MailStep[]) {
  const last = said.at(-1)
  if (last?.to === "ana" && last.tone === "error") return { title: "A mensagem voltou", detail: last.detail }
  if (isQueueFull(mail)) {
    return {
      title: "A fila está cheia",
      detail: `São ${QUEUE_LIMIT} mensagens à espera. Religue o servidor da Bia e deixe o tempo passar.`,
    }
  }
  if (mail.queue.length > 0) {
    return mail.online
      ? { title: "O servidor voltou, mas o seu não sabe", detail: "Ele só descobre na próxima tentativa. Deixe o tempo passar." }
      : { title: "A mensagem espera na fila", detail: "Seu servidor tenta de novo sozinho, com intervalos cada vez maiores." }
  }
  if (last) {
    const waited = mail.inbox.at(-1)?.waited ?? 0
    return waited > 0
      ? { title: "Chegou, com atraso", detail: `Foram ${formatMinutes(waited)} de espera, e você não precisou fazer nada.` }
      : { title: "Chegou à caixa da Bia", detail: "Ela pode ler quando quiser. O SMTP termina aqui; quem busca a mensagem é o IMAP." }
  }
  return mail.online
    ? { title: "Tudo no ar", detail: "Envie uma mensagem e leia a conversa entre os servidores." }
    : { title: "O servidor da Bia está desligado", detail: "Envie uma mensagem mesmo assim e veja onde ela para." }
}
