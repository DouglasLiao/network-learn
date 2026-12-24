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

test("todo simulador deixa escolher a velocidade sem apertar a cena", async ({ page, isMobile }) => {
  test.slow()
  if (!isMobile) await page.setViewportSize({ width: 1280, height: 720 })
  for (const path of PATHS.filter((one) => one.split("/").length > 2)) {
    await page.goto(path)
    await expect(page.getByRole("combobox", { name: "Velocidade" }), path).toHaveValue("1")
    // On small screens the missions are not over the stage.
    if (isMobile) continue
    // Controls that take too many rows squeeze the stage, until the missions cover the camera buttons.
    const camera = await page.getByRole("toolbar", { name: "Câmera" }).boundingBox()
    const missions = await page.getByRole("region", { name: "Simulação" }).getByRole("list").first().boundingBox()
    expect((camera?.y ?? 0) - (missions?.y ?? 0) - (missions?.height ?? 0), path).toBeGreaterThan(12)
  }
})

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
