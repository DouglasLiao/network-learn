"use client"

import type { MailPlace } from "@/constants/email"

import { MAIL_LAYOUT } from "./layouts/post"
import PostStage, { type PostStageProps } from "./PostStage"

/** The two post offices of an e-mail, the sender and the DNS that tells where to go. */
export default function MailStage(props: PostStageProps<MailPlace>) {
  return <PostStage layout={MAIL_LAYOUT} {...props} />
}
