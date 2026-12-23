import AxeBuilder from "@axe-core/playwright"

import { LESSONS } from "@/content/lessons"

import { expect, test } from "./fixtures"

const PATHS = ["/", ...LESSONS.flatMap(({ explore }) => (explore ? [explore.href] : []))]

for (const path of PATHS) {
  test(`${path} é acessível e cabe na largura da tela`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator("canvas")).toBeVisible()

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze()
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([])

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}
