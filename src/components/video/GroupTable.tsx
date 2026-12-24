import { FRAME_RATE, GROUP_SIZES, type GroupSize } from "@/constants/video"
import { buildClip, rateOf } from "@/engines/video/frames"

import { formatNumber } from "./describe-player"

/** What each size of group costs and how long a mistake may last in it. */
export default function GroupTable({ group, withB }: { group: GroupSize, withB: boolean }) {
  return (
    <table className="w-full text-sm">
      <caption className="text-left font-display text-lg font-semibold">O preço de cada I</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          <th scope="col" className="font-normal">Um I a cada</th>
          <th scope="col" className="text-right font-normal">Taxa</th>
          <th scope="col" className="text-right font-normal">Um erro dura até</th>
        </tr>
      </thead>
      <tbody>
        {GROUP_SIZES.map((size) => (
          <tr key={size} className={`h-7 border-t border-ink/15 tabular-nums ${size === group ? "font-semibold" : "text-ink-soft"}`}>
            <td>
              {size} quadros{size === group && <span className="font-normal"> (em uso)</span>}
            </td>
            <td className="text-right">{formatNumber(rateOf(buildClip({ group: size, withB })))} Mb/s</td>
            <td className="text-right">{(size / FRAME_RATE).toLocaleString("pt-BR")} s</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
