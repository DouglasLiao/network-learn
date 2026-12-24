import type { HeaderField } from "@/components/lesson/HeaderDiagram"

/** Joins the size of each field of a header with its name and text, which come from the messages in the same order. */
export const headerFields = (bits: readonly number[], texts: readonly [name: string, text: string][]): HeaderField[] =>
  texts.map(([name, text], i) => ({ name, bits: bits[i], text }))
