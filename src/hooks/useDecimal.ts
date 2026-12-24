import { useFormatter } from "next-intl"

/** Writes numbers as the language of the page does, with one decimal place at most unless told otherwise. */
export function useDecimal() {
  const format = useFormatter()
  return (value: number, digits = 1) => format.number(value, { maximumFractionDigits: digits })
}
