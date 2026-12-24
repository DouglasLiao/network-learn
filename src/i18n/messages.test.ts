import { readdirSync, readFileSync } from "node:fs"
import { createTranslator } from "next-intl"
import { describe, expect, it } from "vitest"

import { DEFAULT_LOCALE, LOCALES } from "@/constants/locales"

type Tree = { [key: string]: string | Tree }

const folder = (locale: string) => `src/messages/${locale}`
const read = (locale: string, file: string): Tree => JSON.parse(readFileSync(`${folder(locale)}/${file}`, "utf8"))

const flatten = (tree: Tree, path = ""): [key: string, text: string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string" ? [[path + key, value] as [string, string]] : flatten(value, `${path}${key}.`),
  )

/** Names of the values and of the tags of a message, which must be the same in every language. */
const parts = (text: string) => [...new Set(text.match(/(?<!(?:one|two|few|many|other|=\d+) )\{\w+(?=[,}])|<\w+>/g))].toSorted()

const files = readdirSync(folder(DEFAULT_LOCALE)).toSorted()

describe.each(LOCALES)("mensagens em %s", (locale) => {
  it("têm os mesmos arquivos", () => {
    expect(readdirSync(folder(locale)).toSorted()).toEqual(files)
  })

  it.each(files)("%s tem as mesmas chaves e valores, sem texto vazio", (file) => {
    const reference = flatten(read(DEFAULT_LOCALE, file))
    const messages = flatten(read(locale, file))
    expect(messages.map(([key]) => key)).toEqual(reference.map(([key]) => key))
    for (const [i, [key, text]] of messages.entries()) {
      expect(text.trim(), key).not.toBe("")
      expect(parts(text), key).toEqual(parts(reference[i][1]))
    }
  })

  it.each(files)("%s só tem mensagens válidas", (file) => {
    const errors: string[] = []
    const messages = flatten(read(locale, file))
    for (const [key, text] of messages) {
      const values = Object.fromEntries(
        parts(text).map((part) => (part.startsWith("<") ? [part.slice(1, -1), (inner: string) => inner] : [part.slice(1), 2])),
      )
      const t = createTranslator({ locale, messages: { text }, onError: ({ message }) => errors.push(`${key}: ${message}`) })
      t.markup("text", values as never)
    }
    expect(errors).toEqual([])
  })
})
