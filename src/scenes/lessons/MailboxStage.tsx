"use client"

import type { MailboxPlace } from "@/constants/email"

import { MAILBOX_LAYOUT } from "./layouts/post"
import PostStage, { type PostStageProps } from "./PostStage"

/** One mailbox between two devices, each with its own copies. */
export default function MailboxStage(props: PostStageProps<MailboxPlace>) {
  return <PostStage layout={MAILBOX_LAYOUT} {...props} />
}
