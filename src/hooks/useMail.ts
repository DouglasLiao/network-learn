import { MAIL_TIME_ON_SCREEN, type RecipientId } from "@/constants/email"
import { send, START, toggleServer, wait, type MailState, type MailStep } from "@/engines/email/mail"

import { useConversation } from "./useConversation"

/** Sends messages between two mail servers. */
export function useMail() {
  const { state, play, ...conversation } = useConversation<MailState, MailStep>(START, MAIL_TIME_ON_SCREEN)

  return {
    ...conversation,
    mail: state,
    send: (to: RecipientId) => play((mail) => send(mail, to)),
    wait: (minutes: number) => play((mail) => wait(mail, minutes)),
    toggleServer: () => play((mail) => ({ state: toggleServer(mail), steps: [] })),
  }
}
