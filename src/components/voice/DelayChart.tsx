import { useTranslations } from "next-intl"

import { BASE_DELAY, DELAY_CHART, FATE_IDS, FATES, PACKET_COUNT, PACKET_TIME, type Fate } from "@/constants/voice"
import { TAGS } from "@/content/rich"
import type { VoicePacket } from "@/engines/voice/playout"

import { MarkList, Marks, type MarkShape } from "./marks"
import TimeChart, { LimitLine } from "./TimeChart"

const SHAPES: Record<Fate, MarkShape> = { heard: "dot", recovered: "diamond", late: "triangle", lost: "cross" }

type DelayChartProps = {
  packets: readonly VoicePacket[]
  wait: number
  /** Moment of the run. Nothing after it is drawn. */
  now: number
  count: (fate: Fate) => number
  finished: boolean
}

/** How long each piece took, against the moment in which it had to be there. */
export default function DelayChart({ packets, wait, now, count, finished }: DelayChartProps) {
  const t = useTranslations("voice-playout.lab.chart")
  const shared = useTranslations("voice-shared.lab")
  const deadline = BASE_DELAY + wait
  const delayOf = ({ ready, sent }: VoicePacket) => (ready === null ? 0 : ready - sent)
  const top = Math.max(DELAY_CHART.minTop, Math.ceil(Math.max(deadline, ...packets.map(delayOf)) / 100) * 100)
  const known = packets.filter(({ plays, ready }) => now >= Math.min(plays, ready ?? plays))
  const middleOf = ({ sent }: VoicePacket) => sent + PACKET_TIME / 2

  return (
    <>
      <TimeChart
        title={t("title")}
        description={t("description", { deadline: String(deadline) })}
        note={t("note", { deadline: String(deadline) })}
        span={PACKET_COUNT * PACKET_TIME}
        top={top}
        about={(time) => {
          const packet = known.find(({ index }) => index === Math.min(PACKET_COUNT - 1, Math.floor(time / PACKET_TIME)))
          return (
            packet && {
              at: middleOf(packet),
              text: (
                <>
                  <p className="text-ink-muted">
                    {t("packet", { number: packet.index + 1, time: String(packet.sent) })}
                  </p>
                  <p>{t.rich(`fates.${packet.fate}`, { ...TAGS, value: String(Math.round(delayOf(packet))) })}</p>
                </>
              ),
            }
          )
        }}
      >
        {({ x, y }) => (
          <>
            <LimitLine y={y(deadline)} />
            {FATE_IDS.map((fate) => (
              <Marks
                key={fate}
                shape={SHAPES[fate]}
                color={FATES[fate]}
                points={known.filter((packet) => packet.fate === fate).map((packet) => [x(middleOf(packet)), y(delayOf(packet))])}
              />
            ))}
          </>
        )}
      </TimeChart>
      <MarkList
        marks={FATE_IDS.map((fate) => ({
          shape: SHAPES[fate],
          color: FATES[fate],
          label: shared(`fates.${fate}`),
          value: finished ? String(count(fate)) : "–",
        }))}
      />
    </>
  )
}
