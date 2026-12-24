import { useFormatter } from "next-intl"

/** Writes the times, in milliseconds, and the lengths, in kilometers, of a ping, with only the digits that matter. */
export function useTripFormat() {
  const format = useFormatter()
  const threeDigits = (value: number) => format.number(value, { maximumSignificantDigits: 3 })

  return {
    time: (milliseconds: number) =>
      milliseconds < 1
        ? `${threeDigits(milliseconds * 1000)} µs`
        : `${format.number(milliseconds, { maximumFractionDigits: milliseconds < 100 ? 1 : 0 })} ms`,
    length: (kilometers: number) =>
      kilometers < 1 ? `${threeDigits(kilometers * 1000)} m` : `${threeDigits(kilometers)} km`,
  }
}
