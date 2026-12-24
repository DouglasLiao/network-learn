import { DOWNLOAD, PACKET_COUNT, PACKET_TIME, DELAY_CHART, TRAFFIC } from "@/constants/voice"
import { delayOf, type QueuedPacket } from "@/engines/voice/queue"

import { MarkList, Marks } from "./marks"
import TimeChart from "./TimeChart"

const { plot } = DELAY_CHART

type QueueChartProps = {
  /** The packets of your voice. */
  mine: readonly QueuedPacket[]
  /** Moment of the run. Nothing after it is drawn. */
  now: number
  finished: boolean
}

/** How long each piece of your voice took to leave the router. */
export default function QueueChart({ mine, now, finished }: QueueChartProps) {
  const delays = mine.map((packet) => delayOf(packet) ?? 0)
  const top = Math.max(40, Math.ceil(Math.max(...delays) / 40) * 40)
  const known = mine.filter(({ arrives, ends }) => now >= (ends ?? arrives))
  const left = known.filter(({ ends }) => ends !== null)
  const dropped = known.filter(({ ends }) => ends === null)
  const value = (packets: readonly QueuedPacket[]) => (finished ? String(packets.length) : "–")

  return (
    <>
      <TimeChart
        title="Tempo da sua voz no roteador"
        description={`Milissegundos entre a chegada de cada pacote de voz ao roteador e a saída dele. O download dura de ${DOWNLOAD.from} a ${DOWNLOAD.to}.`}
        note="Em ms, pelo momento da chegada. A faixa clara é o tempo do download."
        span={PACKET_COUNT * PACKET_TIME}
        top={top}
        about={(time) => {
          const packet = known.find(({ arrives }) => time >= arrives && time < arrives + PACKET_TIME)
          return (
            packet && {
              at: packet.arrives,
              text: (
                <>
                  <p className="text-ink-muted">Chegou aos {packet.arrives} ms</p>
                  <strong>{packet.ends === null ? "Descartado" : `Saiu ${Math.round(packet.ends - packet.arrives)} ms depois`}</strong>
                </>
              ),
            }
          )
        }}
      >
        {({ x, y }) => (
          <>
            <rect
              x={x(DOWNLOAD.from)}
              width={x(DOWNLOAD.to) - x(DOWNLOAD.from)}
              y={plot.top}
              height={plot.bottom - plot.top}
              className="fill-layer-network/15"
            />
            <Marks
              shape="dot"
              color={TRAFFIC.mine.color}
              points={left.map((packet) => [x(packet.arrives), y(delayOf(packet) ?? 0)])}
            />
            <Marks shape="cross" color="danger" points={dropped.map(({ arrives }) => [x(arrives), y(0)])} />
          </>
        )}
      </TimeChart>
      <MarkList
        marks={[
          { shape: "dot", color: TRAFFIC.mine.color, label: "Saíram", value: value(left) },
          { shape: "cross", color: "danger", label: "Descartados", value: value(dropped) },
        ]}
      />
    </>
  )
}
