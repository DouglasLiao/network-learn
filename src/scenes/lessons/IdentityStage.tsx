"use client"

import type { IdentityPlace } from "@/constants/email"

import { IDENTITY_LAYOUT } from "./layouts/post"
import PostStage, { type PostStageProps } from "./PostStage"

/** A post office that asks the DNS about whoever knocks, before choosing a tray. */
export default function IdentityStage(props: PostStageProps<IdentityPlace>) {
  return <PostStage layout={IDENTITY_LAYOUT} {...props} />
}
