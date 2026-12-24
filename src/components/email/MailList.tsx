import type { ReactNode } from "react"
import { Archive, MailOpen, Trash2 } from "lucide-react"

import { MAIL_STATUS, MAILBOX_PLACES, SUBJECTS, type MailboxPlace } from "@/constants/email"
import { statusOf, subjectOf, type ChangeKind, type Mail } from "@/engines/email/mailbox"
import { cssColor } from "@/lib/colors"

const ACTIONS = [
  { kind: "read", label: "Ler", icon: MailOpen, isDone: ({ read }: Mail) => read },
  { kind: "archive", label: "Arquivar", icon: Archive, isDone: ({ archived }: Mail) => archived },
  { kind: "delete", label: "Apagar", icon: Trash2, isDone: () => false },
] as const satisfies readonly { kind: ChangeKind, label: string, icon: unknown, isDone: (mail: Mail) => boolean }[]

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
  const name = MAILBOX_PLACES[place]
  return (
    <section aria-label={name}>
      <div className="mb-1 flex min-h-7 flex-wrap items-center justify-between gap-1">
        <h3 className="text-sm font-semibold">{name}</h3>
        <div className="flex gap-1">{children}</div>
      </div>
      <ul className="text-sm" style={{ minHeight: `${SUBJECTS.length * 1.625}rem` }}>
        {mails.length === 0 && <li className="text-ink-muted">Vazio.</li>}
        {mails.map((mail) => {
          const { label, color } = MAIL_STATUS[statusOf(mail)]
          const subject = subjectOf(mail.uid)
          return (
            <li key={mail.uid} className="flex h-6.5 items-center gap-2 border-t border-ink/15">
              <span className="size-2.5 shrink-0" style={{ backgroundColor: cssColor(color) }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">
                {subject}
                <span className="sr-only">{`: ${label}`}</span>
              </span>
              {onAct &&
                ACTIONS.map(({ kind, label: action, icon: Icon, isDone }) => (
                  <button
                    key={kind}
                    type="button"
                    className="step-button"
                    title={action}
                    aria-label={`${action} “${subject}”`}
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
