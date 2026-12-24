import { QUEUE_LIMIT } from "@/constants/email"
import { isQueueFull, type MailState } from "@/engines/email/mail"
import type { StepValues } from "@/engines/email/step"

const HOUR = 60
const DAY = 24 * HOUR

/** Short time, with at most two units, whose symbols are the same in every language: "2 d 5 h", "1 h 30 min". */
export function formatMinutes(minutes: number) {
  const parts = [
    [Math.floor(minutes / DAY), "d"],
    [Math.floor((minutes % DAY) / HOUR), "h"],
    [minutes % HOUR, "min"],
  ] as const
  const shown = parts.filter(([value]) => value > 0).slice(0, 2)
  return shown.length > 0 ? shown.map(([value, unit]) => `${value} ${unit}`).join(" ") : "0 min"
}

type MailStatusId = "full" | "unaware" | "waiting" | "late" | "arrived" | "ready" | "down"

/** Where things stand between two conversations. `talked` says whether there was one. */
export function describeMail(mail: MailState, talked: boolean): { id: MailStatusId, values?: StepValues } {
  if (isQueueFull(mail)) return { id: "full", values: { count: QUEUE_LIMIT } }
  if (mail.queue.length > 0) return { id: mail.online ? "unaware" : "waiting" }
  if (talked) {
    const waited = mail.inbox.at(-1)?.waited ?? 0
    return waited > 0 ? { id: "late", values: { time: formatMinutes(waited) } } : { id: "arrived" }
  }
  return { id: mail.online ? "ready" : "down" }
}
