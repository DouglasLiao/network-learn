import { HTTP_VIEW, HTTPS_VIEW } from "@/constants/security"

/** What someone in the middle of the way can read from the visitor's login. */
export default function SpyView({ encrypted }: { encrypted: boolean }) {
  return (
    <>
      <h2 className="font-display text-lg font-semibold">O que o espião lê no login</h2>
      <pre
        tabIndex={0}
        role="region"
        aria-label="Pacote visto pelo espião"
        className="mt-2 h-38 overflow-auto bg-night p-2 font-mono text-xs leading-4"
      >
        {encrypted ? HTTPS_VIEW : HTTP_VIEW}
      </pre>
      <p aria-live="polite" className="mt-2 text-sm text-ink-soft">
        {encrypted
          ? "Ele ainda sabe quem fala com quem, mas não o que dizem."
          : "O HTTP viaja em texto puro. A senha está na última linha."}
      </p>
    </>
  )
}
