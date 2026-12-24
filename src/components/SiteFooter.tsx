import { AUTHOR } from "@/constants/site"

const LINK = "underline underline-offset-4 hover:text-ink"

/** Signature of the author. It closes each journey, where the map shows through around it. */
export default function SiteFooter({ className = "" }: { className?: string }) {
  return (
    <footer className={`pointer-events-auto flex flex-wrap gap-x-4 gap-y-1 bg-panel px-3 py-2 text-sm text-ink-soft ${className}`}>
      <p>
        Feito por{" "}
        <a href={AUTHOR.href} className={`font-semibold text-ink ${LINK}`}>
          {AUTHOR.name}
        </a>
      </p>
      {AUTHOR.links.map(({ name, href }) => (
        <a key={name} href={href} className={LINK}>
          {name}
        </a>
      ))}
    </footer>
  )
}
