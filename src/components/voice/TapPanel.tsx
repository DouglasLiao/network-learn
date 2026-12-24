import { useTranslations } from "next-intl"

import {
  CALLER_ADDRESS,
  DRAWN_SAMPLES,
  PACKET_TIME,
  PHONE_PLACES,
  SENTENCE_PACKETS,
  SOUND_BYTES,
  SEAL_BYTES,
  TAP_CHART,
  TAP_TRAVEL,
  type CipherId,
} from "@/constants/voice"
import type { TappedPacket } from "@/engines/voice/wiretap"

const { width, height } = TAP_CHART
const BIGGEST = SOUND_BYTES.fixed + SEAL_BYTES
const STEP = width / SENTENCE_PACKETS
const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(" ")

type TapPanelProps = {
  packets: readonly TappedPacket[]
  cipher: CipherId
  /** Moment of the call. Eva only has what already went by her. */
  now: number
}

/** The latest packet as Eva sees it, and the whole call as heard and as weighed. */
export default function TapPanel({ packets, cipher, now }: TapPanelProps) {
  const t = useTranslations("voice-security.lab.tap")
  const copied = packets.filter((_, i) => i * PACKET_TIME + TAP_TRAVEL / 2 <= now)
  const last = copied.at(-1)
  const sealed = cipher === "sealed"
  const wave = copied
    .flatMap(({ sound }, i) =>
      Array.from(sound, (byte, j) => `${((i + j / DRAWN_SAMPLES) * STEP).toFixed(1)} ${((byte / 255) * height).toFixed(1)}`),
    )
    .join("L")
  const fill = sealed ? "fill-layer-link" : "fill-layer-transport"
  const rows = [
    [t("fromTo"), last && `${PHONE_PLACES.home.address} → ${CALLER_ADDRESS}`],
    [t("numberTime"), last && `${last.number}, ${last.timestamp}`],
    [t("size"), last && t("sizeValue", { value: last.size })],
    [t("sound"), last && hex(last.sound)],
  ]

  return (
    <>
      <h2 className="mb-1 font-display text-lg font-semibold">{t("copied")}</h2>
      <table className="w-full text-sm">
        <caption className="sr-only">{t("caption", { cipher: t(`ciphers.${cipher}`) })}</caption>
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name} className="border-t border-ink/15">
              <th scope="row" className="py-0.5 pr-3 text-left font-normal text-ink-soft">
                {name}
              </th>
              <td className="text-right font-mono text-xs whitespace-nowrap">{value ?? "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figure className="mt-3">
        <figcaption className="text-sm font-semibold">{t("heard")}</figcaption>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t(sealed ? "noise" : "wave")}
          className="w-full"
        >
          <path d={`M0 ${height / 2}H${width}`} className="stroke-ink/15" />
          {wave && <path d={`M${wave}`} fill="none" className={sealed ? "stroke-layer-link" : "stroke-layer-transport"} />}
        </svg>
      </figure>
      <figure className="mt-2">
        <figcaption className="text-sm font-semibold">{t("sizes")}</figcaption>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t("sizesList", { sizes: copied.map(({ size }) => size).join(", ") })}
          className="w-full"
        >
          <path d={`M0 ${height - 0.5}H${width}`} className="stroke-ink/15" />
          {copied.map(({ number, size }, i) => {
            const bar = (size / BIGGEST) * (height - 2)
            return <rect key={number} x={i * STEP} y={height - bar} width={STEP - 1} height={bar} className={fill} />
          })}
        </svg>
      </figure>
    </>
  )
}
