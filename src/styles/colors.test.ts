import { readdirSync, readFileSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { extname, join } from "node:path"

import { describe, expect, it } from "vitest"

import { COLOR_TOKENS } from "@/constants/colors"
import { ICON, THEME_COLOR } from "@/constants/site"

const PALETTE_FILE = join("src", "styles", "colors.css")
const COLOR_VALUE = /(?<![&\w])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch)a?\(/gi

const palette = readFileSync(PALETTE_FILE, "utf8")
const declarations = [...palette.matchAll(/(\/\*(?:(?!\*\/)[^])*\*\/)?\s*--color-([\w-]+):\s*([^;]+);/g)].map(
  ([, comment, name, value]) => ({ comment, name, value }),
)
const valueOf = (token: string) => declarations.find(({ name }) => name === token)?.value

describe("palette", () => {
  it("has the same names as COLOR_TOKENS", () => {
    expect(declarations.map(({ name }) => name).sort()).toEqual([...COLOR_TOKENS].sort())
  })

  it.each(declarations)("explains --color-$name right above it", ({ comment }) => {
    expect(comment, "write where the color is used and why it is needed").toBeDefined()
    // Section titles do not count as a reason.
    expect(comment).not.toContain("----")
  })

  it("never repeats a value, which should be an alias with var()", () => {
    const values = declarations.map(({ value }) => value.toLowerCase()).filter((value) => value.startsWith("#"))
    expect(values.filter((value, i) => values.indexOf(value) !== i)).toEqual([])
  })
})

describe("the rest of the site", () => {
  it("only writes color values in the palette", async () => {
    const paths = readdirSync("src", { recursive: true, encoding: "utf8" })
      .map((path) => join("src", path))
      .filter((path) => [".css", ".ts", ".tsx"].includes(extname(path)) && path !== PALETTE_FILE)
    const strays = await Promise.all(
      paths.map(async (path) => ((await readFile(path, "utf8")).match(COLOR_VALUE) ?? []).map((value) => ({ path, value }))),
    )
    expect(strays.flat()).toEqual([{ path: join("src", "constants", "site.ts"), value: THEME_COLOR }])
  })

  it("keeps the color of the browser chrome equal to the page", () => {
    expect(THEME_COLOR).toBe(valueOf("night"))
  })

  it("draws the icon with colors of the palette", () => {
    const icon = readFileSync(join("public", ICON.url), "utf8")
    const values = declarations.map(({ value }) => value)
    expect((icon.match(COLOR_VALUE) ?? []).filter((value) => !values.includes(value))).toEqual([])
  })
})
