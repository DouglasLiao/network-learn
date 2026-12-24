import { useTranslations } from "next-intl"

import { TALK_HISTORY } from "@/constants/voice"
import type { Talk, TalkSettings } from "@/engines/voice/talk"

type TalkRunsProps = { runs: readonly { settings: TalkSettings, result: Talk }[] }

/** Latest calls, the newest first. Empty rows keep the panel from changing size. */
export default function TalkRuns({ runs }: TalkRunsProps) {
  const t = useTranslations("voice-talk.lab")
  const latest = runs.slice(-TALK_HISTORY).reverse()
  return (
    <table className="mt-2 w-full text-sm">
      <caption className="sr-only">{t("runs.caption")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {(["wait", "loss", "heard", "delay"] as const).map((id, i) => (
            <th key={id} scope="col" className={`font-normal ${i > 1 ? "text-right" : ""}`}>
              {t(`runs.${id}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: TALK_HISTORY }, (_, i) => {
          const run = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
              <td>{run && (run.settings.waitMode === "fixed" ? t("runs.fixed", { wait: run.settings.wait }) : t("runs.adaptive"))}</td>
              <td>{run && t(`losses.${run.settings.loss}`)}</td>
              <td className="text-right">{run && `${Math.round(run.result.share.heard)}%`}</td>
              <td className="text-right">{run && `${Math.round(run.result.delay)} ms`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
