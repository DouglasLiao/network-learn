import { globSync, readFileSync } from "node:fs"
import { basename, dirname } from "node:path"
import { describe, expect, it } from "vitest"

const read = (path: string) => readFileSync(path, "utf8")
const slashes = (path: string) => path.replaceAll("\\", "/")

it("cada exemplo aparece numa lição, com o nome do próprio arquivo", () => {
  const shown = globSync("src/content/**/*tabs.tsx").flatMap((path) => {
    const source = read(path)
    const files = new Map([...source.matchAll(/import (\w+) from "\.\/examples\/([^"]+)"/g)].map(([, name, file]) => [name, file]))
    const blocks = [...source.matchAll(/<CodeBlock file="([^"]+)" code=\{(\w+)\}/g)]
    for (const [, file, name] of blocks) expect(file).toBe(files.get(name))
    return blocks.map(([, file]) => file)
  })
  const written = globSync("src/content/*/examples/*.{py,sh}").map((path) => basename(path))
  expect(shown.toSorted()).toEqual(written.toSorted())
})

describe.each(globSync("src/content/*/examples/index.ts").map(slashes))("%s", (path) => {
  const folder = dirname(path)
  const source = read(path)

  it("traz todo arquivo da pasta, com o próprio nome", () => {
    const files = new Map([...source.matchAll(/import (\w+) from "\.\/([^"]+)"/g)].map(([, name, file]) => [name, file]))
    const listed = [...source.matchAll(/file: "([^"]+)", code: (\w+)/g)]
    for (const [, file, name] of listed) expect(basename(files.get(name) ?? "")).toBe(file)
    expect([...files.values()].toSorted()).toEqual(
      globSync(`${folder}/*/*`).map((file) => slashes(file).slice(folder.length + 1)).toSorted(),
    )
  })

  it("mostra cada exemplo numa lição", () => {
    const tabs = globSync(`${dirname(folder)}/*tabs.tsx`).map(read).join()
    for (const [, id] of source.matchAll(/^ {4}(\w+): \{ file/gm)) expect(tabs).toContain(`{...examples.${id}}`)
  })
})
