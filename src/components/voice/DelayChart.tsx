import { BASE_DELAY, DELAY_CHART, FATES, PACKET_COUNT, PACKET_TIME, type Fate } from "@/constants/voice"
import type { VoicePacket } from "@/engines/voice/playout"

import { MarkList, Marks, type MarkShape } from "./marks"
import TimeChart, { LimitLine } from "./TimeChart"

const SHAPES: Record<Fate, MarkShape> = { heard: "dot", recovered: "diamond", late: "triangle", lost: "cross" }
const FATE_IDS = Object.keys(FATES) as Fate[]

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
  const deadline = BASE_DELAY + wait
  const delayOf = ({ ready, sent }: VoicePacket) => (ready === null ? 0 : ready - sent)
  const top = Math.max(DELAY_CHART.minTop, Math.ceil(Math.max(deadline, ...packets.map(delayOf)) / 100) * 100)
  const known = packets.filter(({ plays, ready }) => now >= Math.min(plays, ready ?? plays))
  const middleOf = ({ sent }: VoicePacket) => sent + PACKET_TIME / 2

  return (
    <>
      <TimeChart
        title="Demora de cada pacote"
        description={`Demora de cada pacote, em milissegundos. Para ser tocado, ele precisa chegar em até ${deadline}. Os totais estão na lista a seguir.`}
        note={`Em ms, pelo momento da fala. Quem fica acima da linha tracejada (${deadline} ms) perde a vez.`}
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
                    Pacote {packet.index + 1}, aos {packet.sent} ms
                  </p>
                  <p>
                    <strong>{packet.ready === null ? "Nunca" : `${Math.round(delayOf(packet))} ms`}</strong>{" "}
                    {FATES[packet.fate].label.toLowerCase()}
                  </p>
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
                color={FATES[fate].color}
                points={known.filter((packet) => packet.fate === fate).map((packet) => [x(middleOf(packet)), y(delayOf(packet))])}
              />
            ))}
          </>
        )}
      </TimeChart>
      <MarkList
        marks={FATE_IDS.map((fate) => ({
          shape: SHAPES[fate],
          ...FATES[fate],
          value: finished ? String(count(fate)) : "–",
        }))}
      />
    </>
  )
}
