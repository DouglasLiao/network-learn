export type Sampling = Readonly<{
  /** Frequency of the signal, in kilohertz. */
  signal: number
  /** Samples taken every millisecond. */
  rate: number
}>

/** Nyquist's condition: more than two samples in each cycle. */
export const isFaithful = ({ signal, rate }: Sampling) => rate > 2 * signal

/**
 * Slowest frequency that passes through the same samples, which is the one a receiver rebuilds. Negative when the wave
 * comes out reversed. Equal to the signal only while the sampling is faithful.
 */
export const rebuiltFrequency = ({ signal, rate }: Sampling) => signal - rate * Math.round(signal / rate)

/** Value of a sine wave after some milliseconds. */
export const waveAt = (frequency: number, time: number) => Math.sin(2 * Math.PI * frequency * time)

/** Instants of the samples within a duration, in milliseconds. */
export const sampleTimes = ({ rate }: Sampling, duration: number) =>
  Array.from({ length: Math.floor(duration * rate) + 1 }, (_, i) => i / rate)
