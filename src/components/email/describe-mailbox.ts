import { DEVICE_IDS } from "@/constants/email"
import type { MailboxState } from "@/engines/email/mailbox"

/** Where things stand while nobody talks to the server. */
export function describeMailbox({ protocol, server, devices, missed }: MailboxState) {
  if (protocol === "imap") {
    const behind = DEVICE_IDS.find((id) => devices[id].waiting.length > 0)
    if (behind) return { title: "changesToSend", detail: "changesToSend", device: behind } as const
    const away = DEVICE_IDS.find((id) => !devices[id].online)
    if (away) return { title: "offline", detail: "offline", device: away } as const
    return { title: "mirrored", detail: "mirrored" } as const
  }

  const holders = DEVICE_IDS.filter((id) => devices[id].downloaded.length > 0)
  if (protocol === "pop-delete") {
    if (missed) return { title: "onlyOne", detail: "onlyOne" } as const
    if (holders.length > 0) return { title: "taken", detail: "taken" } as const
    return { title: "waiting", detail: "mustFetch" } as const
  }
  if (holders.length === DEVICE_IDS.length) return { title: "strangers", detail: "strangers" } as const
  return { title: server.length > 0 && holders.length > 0 ? "kept" : "waiting", detail: "fetchOnBoth" } as const
}
