import type { ComponentProps } from "react"
import Link from "next/link"
import { useLocale } from "next-intl"

import { localizedPath } from "@/lib/addresses"

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string }

/** Link to another page of the site, in the language of this one. */
export default function LocaleLink({ href, ...props }: LocaleLinkProps) {
  return <Link href={localizedPath(useLocale(), href)} {...props} />
}
