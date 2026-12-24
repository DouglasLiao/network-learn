import {
  DRAWN_SAMPLES,
  PACKET_COUNT,
  PACKET_TIME,
  SEAL_BYTES,
  SENTENCE_PACKETS,
  SENTENCE_SEED,
  SENTENCES,
  SOUND_BYTES,
  TAP_TRAVEL,
  type CipherId,
  type Coding,
} from "@/constants/voice"
import { createRandom } from "@/engines/random"
import { createHmac } from "@/engines/wifi/sha1"

export type TapSettings = Readonly<{
  cipher: CipherId
  coding: Coding
  /** Which call this is. Each one has its own sentence and its own key. */
  call: number
}>

/** What anyone on the way can copy. */
export type TappedPacket = Readonly<{
  number: number
  timestamp: number
  /** Bytes after the RTP header, seal included. */
  size: number
  /** Some samples of the sound, as they travel. */
  sound: Uint8Array
}>

const SILENCE = 128
const encoder = new TextEncoder()

/** Sentence said in each call. The one of the call before never repeats, so that each call is a new question. */
export function sentenceOf(call: number): number {
  const random = createRandom(SENTENCE_SEED)
  let sentence = Math.floor(random() * SENTENCES.length)
  for (let i = 0; i < call; i++) sentence = (sentence + 1 + Math.floor(random() * (SENTENCES.length - 1))) % SENTENCES.length
  return sentence
}

/** From silence (0) to the loudest (1). */
export function loudnessAt(sentence: number, index: number) {
  const syllable = SENTENCES[sentence].syllables.find(([start, length]) => index >= start && index < start + length)
  if (!syllable) return 0
  const [start, length, peak] = syllable
  return peak * Math.sin(((index - start + 0.5) / length) * Math.PI)
}

/** Wave of a packet, in samples of one byte, as in G.711 but without its scale. */
const waveOf = (sentence: number, index: number) =>
  Uint8Array.from({ length: DRAWN_SAMPLES }, (_, i) =>
    Math.round(SILENCE + (SILENCE - 1) * loudnessAt(sentence, index) * Math.sin((index * DRAWN_SAMPLES + i) * 1.9)),
  )

/**
 * Bytes that only the two phones can work out, one new sequence per packet. SRTP takes them from AES in counter mode;
 * here they come from a keyed hash of the same counter.
 */
function createKeystream(call: number) {
  const hmac = createHmac(encoder.encode(`chave da chamada ${call}`))
  return (index: number) => hmac(encoder.encode(`pacote ${index}`))
}

export const mask = (sound: Uint8Array, stream: Uint8Array) => sound.map((byte, i) => byte ^ stream[i])

export function tap({ cipher, coding, call }: TapSettings): readonly TappedPacket[] {
  const sentence = sentenceOf(call)
  const keystream = createKeystream(call)
  const { silence, loud } = SOUND_BYTES.variable
  return Array.from({ length: SENTENCE_PACKETS }, (_, index) => {
    const wave = waveOf(sentence, index)
    const sound = coding === "fixed" ? SOUND_BYTES.fixed : Math.round(silence + (loud - silence) * loudnessAt(sentence, index))
    return {
      number: call * PACKET_COUNT + index,
      timestamp: index * PACKET_TIME * 8,
      size: sound + (cipher === "sealed" ? SEAL_BYTES : 0),
      sound: cipher === "sealed" ? mask(wave, keystream(index)) : wave,
    }
  })
}

export const endOfTap = (packets: readonly TappedPacket[]) => packets.length * PACKET_TIME + TAP_TRAVEL
