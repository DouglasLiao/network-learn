import { globSync, readFileSync } from "node:fs"
import { expect, it } from "vitest"

/** Examples have a folder per language, and the names of the languages are the same in every one. */
const ALLOWED = [/[\\/]examples[\\/]/, /\.test\.tsx?$/, /locales\.ts$/]
const ACCENTS = /[à-öø-ÿ]/i
const COMMENT = /^\s*(\/\/|\/?\*|\{\/\*)/

it("nenhum texto em português fica no código, fora de src/messages", () => {
  const loose = globSync("src/**/*.{ts,tsx}")
    .filter((path) => !ALLOWED.some((allowed) => allowed.test(path)))
    .flatMap((path) =>
      readFileSync(path, "utf8")
        .split("\n")
        .flatMap((line, i) => (ACCENTS.test(line) && !COMMENT.test(line) ? [`${path}:${i + 1} ${line.trim()}`] : [])),
    )
  expect(loose).toEqual([])
})
