import { useTranslations } from "next-intl"

import { QUEUE_LIMIT } from "@/constants/email"
import { recipientOf, type MailState } from "@/engines/email/mail"

import { formatMinutes } from "./describe-mail"

/** What the server of the sender still has to deliver. Empty rows keep the stage above from changing size. */
export default function LetterTable({ mail: { queue, clock } }: { mail: MailState }) {
  const t = useTranslations("email-mail.lab.table")
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{t("caption")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          <th scope="col" className="font-normal">
            {t("to")}
          </th>
          <th scope="col" className="font-normal">
            {t("attempts")}
          </th>
          <th scope="col" className="text-right font-normal">
            {t("next")}
          </th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: QUEUE_LIMIT }, (_, i) => {
          const letter = queue[i]
          return (
            <tr key={i} className="border-t border-ink/15">
              <td className="font-mono text-xs leading-5">{letter ? recipientOf(letter.to).address : t("free")}</td>
              <td className="tabular-nums">{letter?.attempts}</td>
              <td className="text-right tabular-nums">{letter && formatMinutes(letter.next - clock)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
