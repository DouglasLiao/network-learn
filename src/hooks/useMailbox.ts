import { MAIL_TIME_ON_SCREEN, type AccessProtocol, type DeviceId } from "@/constants/email"
import {
  act,
  arrive,
  begin,
  download,
  toggleOnline,
  type ChangeKind,
  type MailboxState,
  type MailboxStep,
} from "@/engines/email/mailbox"

import { useConversation } from "./useConversation"

/** One mailbox read on two devices, by IMAP or by POP3. */
export function useMailbox() {
  const { state, play, ...conversation } = useConversation<MailboxState, MailboxStep>(begin("imap"), MAIL_TIME_ON_SCREEN)

  return {
    ...conversation,
    mailbox: state,
    begin: (protocol: AccessProtocol) => play(() => ({ state: begin(protocol), steps: [] })),
    arrive: () => play(arrive),
    act: (device: DeviceId, uid: number, kind: ChangeKind) => play((mailbox) => act(mailbox, device, uid, kind)),
    toggleOnline: (device: DeviceId) => play((mailbox) => toggleOnline(mailbox, device)),
    download: (device: DeviceId) => play((mailbox) => download(mailbox, device)),
  }
}
