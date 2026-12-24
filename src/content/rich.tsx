import type { ReactNode } from "react"

/** Tags that the texts of the lessons may use, for `t.rich`. */
export const TAGS = {
  strong: (text: ReactNode) => <strong>{text}</strong>,
  em: (text: ReactNode) => <em>{text}</em>,
  code: (text: ReactNode) => <code>{text}</code>,
}

/** The same, with a `<link>` to an address. */
export const withLink = (href: string) => ({ ...TAGS, link: (text: ReactNode) => <a href={href}>{text}</a> })
