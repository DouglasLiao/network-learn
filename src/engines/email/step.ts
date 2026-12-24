import type { MailTone } from "@/constants/email"

/** What varies in a line: addresses, names and counts. */
export type StepValues = Readonly<Record<string, string | number>>

/** One line of a conversation, or something handed over, between two places of a stage. */
export type PostStep<Place extends string, Line extends string = string> = {
  from: Place
  to: Place
  tone: MailTone
  /** What is said. The interface has a text and an explanation for each one. */
  line: Line
  values?: StepValues
  /** Places crossed on the way. */
  via?: readonly Place[]
  /** Where it is thrown away, for what never arrives. */
  lostAt?: Place
  /** A bare packet of the network, instead of a letter or a line of text. */
  packet?: boolean
}
