import { useTranslations } from "next-intl"

import {
  DELAY_CHART,
  PHRASE_TIME,
  TALK_FATE_IDS,
  TALK_FATES,
  TALK_SHAPE,
  WEATHERS,
  type TalkFate,
  type WeatherId,
} from "@/constants/voice"
import { TAGS } from "@/content/rich"
import type { Talk, TalkPacket } from "@/engines/voice/talk"

import { MarkList, Marks, type MarkShape } from "./marks"
import TimeChart from "./TimeChart"

const { plot } = DELAY_CHART
const SHAPES: Record<TalkFate, MarkShape> = { heard: "dot", hidden: "diamond", late: "triangle", lost: "cross" }
const SPAN = TALK_SHAPE.phrases * PHRASE_TIME

const tripOf = ({ arrives, sent }: TalkPacket) => (arrives === null ? 0 : arrives - sent)

type TalkChartProps = {
  talk: Talk
  weather: WeatherId
  /** Moment of the call. Nothing after it is drawn. */
  now: number
  finished: boolean
}

/** The trip of each packet against the wait of its sentence, which is a step of a stair. */
export default function TalkChart({ talk: { packets, waits, share }, weather, now, finished }: TalkChartProps) {
  const t = useTranslations("voice-talk.lab.chart")
  const shared = useTranslations("voice-shared.lab")
  const { from, to } = WEATHERS.find(({ id }) => id === weather) ?? WEATHERS[0]
  const top = Math.ceil(Math.max(...waits, ...packets.map(tripOf)) / 100) * 100
  const known = packets.filter(({ sent, arrives, plays }) => now >= Math.min(plays, arrives ?? sent))
  const speech = PHRASE_TIME - TALK_SHAPE.silence

  return (
    <>
      <TimeChart
        title={t("title")}
        description={t("description")}
        note={t("note")}
        span={SPAN}
        top={top}
        about={(time) => {
          const phrase = Math.min(waits.length - 1, Math.floor(time / PHRASE_TIME))
          return now < phrase * PHRASE_TIME
            ? undefined
            : {
                at: time,
                text: (
                  <>
                    <p className="text-ink-muted">{t("phrase", { number: phrase + 1 })}</p>
                    <p>{t.rich("wait", { ...TAGS, value: String(Math.round(waits[phrase])) })}</p>
                  </>
                ),
              }
        }}
      >
        {({ x, y }) => (
          <>
            {to > from && (
              <rect
                x={x(from * PHRASE_TIME)}
                width={x(to * PHRASE_TIME) - x(from * PHRASE_TIME)}
                y={plot.top}
                height={plot.bottom - plot.top}
                className="fill-danger/15"
              />
            )}
            {TALK_FATE_IDS.map((fate) => (
              <Marks
                key={fate}
                shape={SHAPES[fate]}
                color={TALK_FATES[fate]}
                points={known.filter((packet) => packet.fate === fate).map((packet) => [x(packet.sent), y(tripOf(packet))])}
              />
            ))}
            <path
              d={waits
                .map((wait, phrase) => ({ wait, start: phrase * PHRASE_TIME }))
                .filter(({ start }) => now >= start)
                .map(({ wait, start }) => `M${x(start)} ${y(wait)}H${x(start + speech)}`)
                .join("")}
              className="stroke-ink"
              strokeWidth="2.5"
            />
          </>
        )}
      </TimeChart>
      <MarkList
        marks={TALK_FATE_IDS.map((fate) => ({
          shape: SHAPES[fate],
          color: TALK_FATES[fate],
          label: shared(`fates.${fate}`),
          value: finished ? `${Math.round(share[fate])}%` : "–",
        }))}
      />
    </>
  )
}
