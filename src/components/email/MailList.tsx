import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Archive, MailOpen, Trash2 } from "lucide-react"

import { MAIL_STATUS_COLORS, SUBJECT_IDS, type MailboxPlace } from "@/constants/email"
import { statusOf, subjectOf, type ChangeKind, type Mail } from "@/engines/email/mailbox"
import { cssColor } from "@/lib/colors"

const ACTIONS = [
  { kind: "read", icon: MailOpen, isDone: ({ read }: Mail) => read },
  { kind: "archive", icon: Archive, isDone: ({ archived }: Mail) => archived },
  { kind: "delete", icon: Trash2, isDone: () => false },
] as const satisfies readonly { kind: ChangeKind, icon: unknown, isDone: (mail: Mail) => boolean }[]

type MailListProps = {
  place: MailboxPlace
  mails: readonly Mail[]
  disabled?: boolean
  /** Only devices have it: nobody reads on the server. */
  onAct?: (uid: number, kind: ChangeKind) => void
  /** Buttons beside the name. */
  children?: ReactNode
}

/** What one place holds. The height is the one of a full mailbox, so that nothing jumps. */
export default function MailList({ place, mails, disabled, onAct, children }: MailListProps) {
  const t = useTranslations("email-mailbox.lab")
  const name = t(`places.${place}`)
  return (
    <section aria-label={name}>
      <div className="mb-1 flex min-h-7 flex-wrap items-center justify-between gap-1">
        <h3 className="text-sm font-semibold">{name}</h3>
        <div className="flex gap-1">{children}</div>
      </div>
      <ul className="text-sm" style={{ minHeight: `${SUBJECT_IDS.length * 1.625}rem` }}>
        {mails.length === 0 && <li className="text-ink-muted">{t("empty")}</li>}
        {mails.map((mail) => {
          const status = statusOf(mail)
          const subject = t(`subjects.${subjectOf(mail.uid)}`)
          return (
            <li key={mail.uid} className="flex h-6.5 items-center gap-2 border-t border-ink/15">
              <span className="size-2.5 shrink-0" style={{ backgroundColor: cssColor(MAIL_STATUS_COLORS[status]) }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">
                {subject}
                <span className="sr-only">{`: ${t(`marks.${status}`)}`}</span>
              </span>
              {onAct &&
                ACTIONS.map(({ kind, icon: Icon, isDone }) => (
                  <button
                    key={kind}
                    type="button"
                    className="step-button"
                    title={t(`actions.${kind}`)}
                    aria-label={t(`actionOn.${kind}`, { subject })}
                    disabled={disabled || isDone(mail)}
                    onClick={() => onAct(mail.uid, kind)}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </button>
                ))}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
