import AxeBuilder from "@axe-core/playwright"
import type { Page } from "@playwright/test"

import { JOURNEYS } from "@/content/journeys"

import { expect, test } from "./fixtures"

const violationsIn = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze()
  return violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))
}

const PATHS = JOURNEYS.flatMap(({ href, stops }) => [href, ...stops.flatMap(({ explore }) => explore?.href ?? [])])

for (const path of PATHS) {
  test(`${path} é acessível e cabe na largura da tela`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator("canvas")).toBeVisible()

    expect(await violationsIn(page)).toEqual([])

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test("o guia da jornada é acessível e cabe na tela", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Como funciona" }).click()
  const guide = page.getByRole("dialog", { name: "Como funciona" })
  await expect(guide).toBeInViewport({ ratio: 1 })
  expect(await violationsIn(page)).toEqual([])
})

test("a janela do código é acessível e cabe na tela", async ({ page }) => {
  await page.goto("/licoes/transporte")
  await page.getByRole("tab", { name: "Exemplo" }).click()
  await page.getByRole("button", { name: /^Expandir código/ }).first().click()
  await expect(page.getByRole("dialog")).toBeInViewport({ ratio: 1 })
  expect(await violationsIn(page)).toEqual([])
})
