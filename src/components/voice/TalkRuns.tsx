import { LOSS_KINDS, TALK_HISTORY } from "@/constants/voice"
import type { Talk, TalkSettings } from "@/engines/voice/talk"

type TalkRunsProps = { runs: readonly { settings: TalkSettings, result: Talk }[] }

/** Latest calls, the newest first. Empty rows keep the panel from changing size. */
export default function TalkRuns({ runs }: TalkRunsProps) {
  const latest = runs.slice(-TALK_HISTORY).reverse()
  return (
    <table className="mt-2 w-full text-sm">
      <caption className="sr-only">Últimas ligações</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {["Espera", "Perda", "Ouvida", "Demora média"].map((name, i) => (
            <th key={name} scope="col" className={`font-normal ${i > 1 ? "text-right" : ""}`}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: TALK_HISTORY }, (_, i) => {
          const run = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
              <td>{run && (run.settings.waitMode === "fixed" ? `Fixa, ${run.settings.wait} ms` : "Adaptada")}</td>
              <td>{run && LOSS_KINDS.find(({ id }) => id === run.settings.loss)?.label}</td>
              <td className="text-right">{run && `${Math.round(run.result.share.heard)}%`}</td>
              <td className="text-right">{run && `${Math.round(run.result.delay)} ms`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
