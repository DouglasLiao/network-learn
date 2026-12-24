"use client"

import { useEffect, useId, useRef } from "react"
import { useTranslations } from "next-intl"
import { Check, Copy, FileCode, Maximize2, X } from "lucide-react"

import { useCopy } from "@/hooks/useCopy"

type CodeBlockProps = {
  /** Name of the file in the examples folder. */
  file: string
  code: string
}

/** An example of the lesson: a card in the text, which opens the source code in a dialog with numbered lines. */
export default function CodeBlock({ file, code }: CodeBlockProps) {
  const t = useTranslations("common.code")
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const source = code.trimEnd()
  const lines = source.split("\n")
  const { copy, result } = useCopy(source)

  // The page may stay in the document after the navigation, and would come back with the code open.
  useEffect(() => {
    const dialog = dialogRef.current
    return () => dialog?.close()
  }, [])

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/25 bg-night p-3">
      <p className="flex min-w-0 items-center gap-2">
        <FileCode aria-hidden="true" className="size-5 shrink-0 text-packet" />
        <span className="min-w-0">
          <code className="block break-words">{file}</code>
          <span className="block text-xs text-ink-muted">{t("lines", { count: lines.length })}</span>
        </span>
      </p>
      <button type="button" aria-haspopup="dialog" className="button" onClick={() => dialogRef.current?.showModal()}>
        <Maximize2 aria-hidden="true" className="size-4" />
        {t("expand")}
        <span className="sr-only">{t("of", { file })}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="code-dialog"
        // Only a click on the backdrop has the dialog itself as the target.
        onClick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
      >
        <div className="flex max-h-[inherit] flex-col">
          <div className="flex flex-wrap items-center gap-3 border-b-2 border-ink/25 p-3">
            <h2 id={titleId} className="min-w-0 flex-1 font-mono text-sm font-semibold break-words">
              {file}
            </h2>
            <button type="button" className="button" onClick={copy}>
              {result?.copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
              {t(result?.copied ? "copied" : "copy")}
            </button>
            <button type="button" aria-label={t("close")} className="button" onClick={() => dialogRef.current?.close()}>
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <p role="status" className={result?.copied === false ? "p-3 text-sm text-danger-soft" : "sr-only"}>
            {result && t(result.copied ? "done" : "failed")}
          </p>
          {/* Focusable, so that long code can be scrolled with the keyboard. */}
          <pre tabIndex={0} className="code-lines">
            <code>
              {lines.map((line, i) => (
                <span key={i} className="code-line">{`${line}\n`}</span>
              ))}
            </code>
          </pre>
        </div>
      </dialog>
    </div>
  )
}
