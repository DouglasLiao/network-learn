/** What just happened in a simulation, and why. Goes inside a region that readers follow. */
export default function EventText({ name, detail }: { name: string, detail: string }) {
  return (
    <>
      <h2 className="font-display text-xl font-semibold">{name}</h2>
      <p className="text-sm text-ink-soft">{detail}</p>
    </>
  )
}
