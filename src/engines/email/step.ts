import type { MailTone } from "@/constants/email"

/** One line of a conversation, or something handed over, between two places of a stage. */
export type PostStep<Place extends string> = {
  from: Place
  to: Place
  tone: MailTone
  text: string
  detail: string
  /** Places crossed on the way. */
  via?: readonly Place[]
  /** Where it is thrown away, for what never arrives. */
  lostAt?: Place
  /** A bare packet of the network, instead of a letter or a line of text. */
  packet?: boolean
}
