/** Headline number with its caption, to be used inside a <dl>. */
export default function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="font-display text-3xl leading-none font-semibold">{value}</dd>
    </div>
  );
}
