import type { Verdict } from "@/constants/email"
import { isForged, type Check, type IdentityState } from "@/engines/email/authentication"

const FORGED_TITLES = { inbox: "forgedInbox", spam: "forgedSpam", rejected: "forgedRejected" } as const satisfies Record<Verdict, string>
const HONEST_TITLES = { inbox: "honestInbox", spam: "honestSpam", rejected: "honestRejected" } as const satisfies Record<Verdict, string>

/** What the server of the recipient concluded about the latest letter, or what there is to try. */
export function describeIdentity({ settings, report }: IdentityState) {
  if (!report) {
    const id = settings.sender === "eva" ? "evaWrites" : "anaWrites"
    return { title: id, detail: id } as const
  }
  const { spf, dkim, passed, verdict } = report
  if (settings.sender === "ana") {
    if (!passed) return { title: HONEST_TITLES[verdict], detail: "bothBroken" } as const
    const id = settings.forwarded ? "forwarded" : settings.footer ? "footer" : "allGood"
    return { title: id, detail: id } as const
  }
  if (isForged(settings)) {
    const slipped = [spf, dkim].some(({ result }) => result === "pass")
    const detail = verdict === "inbox" ? "onlyWatching" : slipped ? "ownDomain" : "nothingToShow"
    return { title: FORGED_TITLES[verdict], detail } as const
  }
  const id = passed ? "lookalike" : "lookalikeUnproven"
  return { title: id, detail: id } as const
}

/** Whether the domain checked is the one that the reader sees, once the check itself passed. */
export const describeAlignment = ({ result, aligned }: Check) => (result === "pass" ? (aligned ? "yes" : "no") : null)
