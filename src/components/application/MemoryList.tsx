import type { Memory } from "@/engines/application/visit"

function describeTime(seconds: number) {
  if (seconds < 3600) return `${Math.ceil(seconds / 60)} min`
  return `${Math.ceil(seconds / 3600)} h`
}

function Entries({ title, entries }: { title: string, entries: readonly { name: string, note: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      {entries.length === 0 ? (
        <p className="text-xs text-ink-soft">Nada guardado</p>
      ) : (
        <ul className="mt-1 flex flex-wrap gap-1 text-xs">
          {entries.map(({ name, note }) => (
            <li key={name} className="border border-ink-muted px-1.5 py-0.5">
              {name} <span className="text-ink-muted">{note}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** What was learned in earlier visits and still holds. */
export default function MemoryList({ memory: { addresses, zones, copies }, now }: { memory: Memory, now: number }) {
  const known = [
    ...Object.entries(zones).map(([zone, expiresAt]) => ({ name: `Quem cuida de ${zone.includes(".") ? "" : "."}${zone}`, expiresAt })),
    ...Object.entries(addresses).map(([host, { expiresAt }]) => ({ name: `IP de ${host}`, expiresAt })),
  ].filter(({ expiresAt }) => expiresAt > now)

  return (
    <div className="mt-3 space-y-2 lg:max-h-44 lg:overflow-y-auto">
      <Entries
        title="Memória do resolvedor"
        entries={known.map(({ name, expiresAt }) => ({ name, note: describeTime(expiresAt - now) }))}
      />
      <Entries
        title="Cópias no navegador"
        entries={Object.entries(copies).map(([url, etag]) => ({ name: url, note: etag }))}
      />
    </div>
  )
}
