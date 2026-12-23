import { journeyById } from "@/content/journeys"

import { expect, test } from "./fixtures"

const { stops } = journeyById("voz")
const lessons = stops.filter(({ explore }) => explore)

test("a jornada da voz rola pelas próprias paradas, e as lições seguem nela", async ({ page }) => {
  await page.goto("/voz")
  const menu = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(menu).toHaveText(stops.map(({ name }) => name))
  for (const [i, { id, title }] of stops.entries()) {
    await menu.nth(i).click()
    await expect(menu.nth(i)).toHaveAttribute("aria-current", "step")
    await expect(page.locator(`#${id}`).getByRole("heading", { name: title })).toBeInViewport()
  }

  await page.locator(`#${lessons[0].id}`).getByRole("link", { name: "Explorar no simulador" }).click()
  for (const [i, { name, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name)
    if (i < lessons.length - 1) await page.getByRole("link", { name: /^Próxima lição/ }).click()
  }
})
