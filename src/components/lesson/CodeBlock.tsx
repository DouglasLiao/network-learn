/** Source code shown to the reader. Focusable, so that long lines can be scrolled with the keyboard. */
export default function CodeBlock({ code }: { code: string }) {
  return (
    <pre tabIndex={0}>
      <code>{code.trimEnd()}</code>
    </pre>
  )
}
