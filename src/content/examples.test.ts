import { globSync, readFileSync } from "node:fs"
import { basename } from "node:path"
import { expect, it } from "vitest"

const read = (path: string) => readFileSync(path, "utf8")

it("cada exemplo aparece numa lição, com o nome do próprio arquivo", () => {
  const shown = globSync("src/content/**/*tabs.tsx").flatMap((path) => {
    const source = read(path)
    const files = new Map([...source.matchAll(/import (\w+) from "\.\/examples\/([^"]+)"/g)].map(([, name, file]) => [name, file]))
    const blocks = [...source.matchAll(/<CodeBlock file="([^"]+)" code=\{(\w+)\}/g)]
    for (const [, file, name] of blocks) expect(file).toBe(files.get(name))
    return blocks.map(([, file]) => file)
  })
  const written = globSync("src/content/*/examples/*").map((path) => basename(path))
  expect(shown.toSorted()).toEqual(written.toSorted())
})
