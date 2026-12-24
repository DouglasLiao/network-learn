import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { FRAME_RATE, GROUP_SIZES, type GroupSize } from "@/constants/video"
import { buildClip, rateOf } from "@/engines/video/frames"
import { useDecimal } from "@/hooks/useDecimal"

const note = (text: ReactNode) => <span className="font-normal">{text}</span>

/** What each size of group costs and how long a mistake may last in it. */
export default function GroupTable({ group, withB }: { group: GroupSize, withB: boolean }) {
  const t = useTranslations("video-frames.lab")
  const decimal = useDecimal()
  return (
    <table className="w-full text-sm">
      <caption className="text-left font-display text-lg font-semibold">{t("table.title")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          <th scope="col" className="font-normal">{t("groupSize")}</th>
          <th scope="col" className="text-right font-normal">{t("table.rate")}</th>
          <th scope="col" className="text-right font-normal">{t("table.error")}</th>
        </tr>
      </thead>
      <tbody>
        {GROUP_SIZES.map((size) => (
          <tr key={size} className={`h-7 border-t border-ink/15 tabular-nums ${size === group ? "font-semibold" : "text-ink-soft"}`}>
            <td>{size === group ? t.rich("table.inUse", { size, note }) : t("count", { size })}</td>
            <td className="text-right">{decimal(rateOf(buildClip({ group: size, withB })))} Mb/s</td>
            <td className="text-right">{decimal(size / FRAME_RATE, 3)} s</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
