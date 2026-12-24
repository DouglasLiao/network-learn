import {
  DEVICE_IDS,
  FIRST_MAILS,
  SUBJECT_IDS,
  type AccessProtocol,
  type DeviceId,
  type MailboxPlace,
  type MailStatus,
} from "@/constants/email"

import type { PostStep, StepValues } from "./step"

/** `uid` numbers the messages in the order of arrival, and never changes. */
export type Mail = Readonly<{
  uid: number
  read: boolean
  archived: boolean
  /** Device where it was read first, as far as this copy knows. */
  readOn: DeviceId | null
}>
export type ChangeKind = "read" | "archive" | "delete"
type Change = Readonly<{ uid: number, kind: ChangeKind }>

export type MailDevice = Readonly<{
  online: boolean
  mails: readonly Mail[]
  /** Changes made offline, that the server does not know yet. Only in IMAP. */
  waiting: readonly Change[]
  /** Messages already downloaded, even if deleted later. Only in POP3. */
  downloaded: readonly number[]
}>

export type MailboxState = Readonly<{
  protocol: AccessProtocol
  arrived: number
  server: readonly Mail[]
  devices: Readonly<Record<DeviceId, MailDevice>>
  /** Whether changes made offline have reached the server. */
  caughtUp: boolean
  /** Whether a device looked for messages that the other one had already taken from the server. */
  missed: boolean
}>

export type MailboxLine =
  | "arrived"
  | ChangeKind
  /** The same requests, about a message that the server no longer has. */
  | `${ChangeKind}Gone`
  | "seenElsewhere"
  | "goneElsewhere"
  | "askNews"
  | "news"
  | "caughtUp"
  | "list"
  | "listed"
  | "retrieve"
  | "retrieved"
  | "mark"
  | "quitKeeping"
  | "quitDeleting"
  | "bye"
export type MailboxStep = PostStep<MailboxPlace, MailboxLine>
export type MailboxTurn = { state: MailboxState, steps: readonly MailboxStep[] }

const newMail = (uid: number): Mail => ({ uid, read: false, archived: false, readOn: null })
export const subjectOf = (uid: number) => SUBJECT_IDS[uid - 1]
export const statusOf = ({ read, archived }: Mail): MailStatus => (archived ? "archived" : read ? "read" : "unread")
export const isMailboxFull = ({ arrived }: MailboxState) => arrived >= SUBJECT_IDS.length
const otherThan = (device: DeviceId): DeviceId => (device === "phone" ? "laptop" : "phone")

/** Some messages waiting on the server. In IMAP, both devices already show them. */
export function begin(protocol: AccessProtocol): MailboxState {
  const server = Array.from({ length: FIRST_MAILS }, (_, i) => newMail(i + 1))
  const device: MailDevice = { online: true, mails: protocol === "imap" ? server : [], waiting: [], downloaded: [] }
  return { protocol, arrived: FIRST_MAILS, server, devices: { phone: device, laptop: device }, caughtUp: false, missed: false }
}

const withDevice = (state: MailboxState, id: DeviceId, change: Partial<MailDevice>): MailboxState => ({
  ...state,
  devices: { ...state.devices, [id]: { ...state.devices[id], ...change } },
})

const applyTo = (mails: readonly Mail[], { uid, kind }: Change, device: DeviceId): readonly Mail[] =>
  kind === "delete"
    ? mails.filter((mail) => mail.uid !== uid)
    : mails.map((mail) =>
        mail.uid !== uid
          ? mail
          : kind === "archive"
            ? { ...mail, archived: true }
            : { ...mail, read: true, readOn: mail.readOn ?? device },
      )

/** Tells the devices that are connected how the mailbox is now. */
function spread(state: MailboxState, line: MailboxLine, values?: StepValues, except?: DeviceId): MailboxTurn {
  const listeners = DEVICE_IDS.filter((id) => state.devices[id].online)
  return {
    state: listeners.reduce((current, id) => withDevice(current, id, { mails: current.server }), state),
    steps: listeners
      .filter((id) => id !== except)
      .map((id) => ({ from: "server", to: id, tone: "answer", line, values })),
  }
}

/** Sends the changes of a device to the server, in the order in which they were made. */
function report(state: MailboxState, id: DeviceId): MailboxTurn {
  const { waiting } = state.devices[id]
  const steps = waiting.map(({ uid, kind }): MailboxStep => {
    const exists = state.server.some((mail) => mail.uid === uid)
    return {
      from: id,
      to: "server",
      tone: "ask",
      line: exists ? kind : `${kind}Gone`,
      values: { uid },
    }
  })
  const server = waiting.reduce((mails, change) => applyTo(mails, change, id), state.server)
  return { state: withDevice({ ...state, server }, id, { waiting: [] }), steps }
}

/** A message comes in by SMTP. */
export function arrive(state: MailboxState): MailboxTurn {
  if (isMailboxFull(state)) return { state, steps: [] }
  const uid = state.arrived + 1
  const after: MailboxState = { ...state, arrived: uid, server: [...state.server, newMail(uid)] }
  if (state.protocol !== "imap") return { state: after, steps: [] }
  return spread(after, "arrived", { uid })
}

/** Reads, files or deletes a message on one of the devices. */
export function act(state: MailboxState, id: DeviceId, uid: number, kind: ChangeKind): MailboxTurn {
  const device = state.devices[id]
  const target = device.mails.find((mail) => mail.uid === uid)
  if (!target || (kind === "read" && target.read) || (kind === "archive" && target.archived)) return { state, steps: [] }
  const mails = applyTo(device.mails, { uid, kind }, id)
  // In POP3, what a device does to its copies is nobody else's business.
  if (state.protocol !== "imap") return { state: withDevice(state, id, { mails }), steps: [] }

  const noted = withDevice(state, id, { mails, waiting: [...device.waiting, { uid, kind }] })
  if (!device.online) return { state: noted, steps: [] }
  const told = report(noted, id)
  const news = spread(told.state, kind === "read" ? "seenElsewhere" : "goneElsewhere", undefined, id)
  return { state: news.state, steps: [...told.steps, ...news.steps] }
}

/** Connects or disconnects a device. In IMAP, coming back is enough to catch up. */
export function toggleOnline(state: MailboxState, id: DeviceId): MailboxTurn {
  const device = state.devices[id]
  const toggled = withDevice(state, id, { online: !device.online })
  if (device.online || state.protocol !== "imap") return { state: toggled, steps: [] }

  const told = report(toggled, id)
  const changed = device.waiting.length > 0
  const caughtUp = state.caughtUp || device.waiting.some(({ uid }) => state.server.some((mail) => mail.uid === uid))
  const news = spread({ ...told.state, caughtUp }, "caughtUp", undefined, id)
  return {
    state: news.state,
    steps: [
      ...told.steps,
      { from: id, to: "server", tone: "ask", line: "askNews" },
      { from: "server", to: id, tone: "answer", line: "news", values: { count: told.state.server.length } },
      ...(changed ? news.steps : []),
    ],
  }
}

/** Downloads what is new for a device, in POP3. */
export function download(state: MailboxState, id: DeviceId): MailboxTurn {
  const { protocol, server, arrived } = state
  const device = state.devices[id]
  if (protocol === "imap" || !device.online) return { state, steps: [] }

  const fresh = server.filter(({ uid }) => !device.downloaded.includes(uid))
  const taken = state.devices[otherThan(id)].downloaded
  const missed = Array.from({ length: arrived }, (_, i) => i + 1).some(
    (uid) => taken.includes(uid) && !device.downloaded.includes(uid) && !server.some((mail) => mail.uid === uid),
  )
  const deletes = protocol === "pop-delete"
  const ask = (line: MailboxLine, values?: StepValues): MailboxStep => ({ from: id, to: "server", tone: "ask", line, values })
  const answer = (line: MailboxLine, values?: StepValues): MailboxStep => ({ from: "server", to: id, tone: "answer", line, values })

  return {
    state: {
      ...withDevice(state, id, {
        mails: [...device.mails, ...fresh],
        downloaded: [...device.downloaded, ...fresh.map(({ uid }) => uid)],
      }),
      server: deletes ? [] : server,
      missed: state.missed || missed,
    },
    steps: [
      ask("list"),
      answer("listed", { count: server.length }),
      ...fresh.flatMap((mail) => {
        // In a session, messages are called by their place in the list.
        const number = server.indexOf(mail) + 1
        return [
          ask("retrieve", { number, uid: mail.uid }),
          answer("retrieved", { uid: mail.uid }),
          ...(deletes ? [ask("mark", { number })] : []),
        ]
      }),
      ask(deletes ? "quitDeleting" : "quitKeeping"),
      answer("bye"),
    ],
  }
}
