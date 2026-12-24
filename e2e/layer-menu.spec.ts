import { JOURNEYS } from "@/content/journeys"

import { button, expect, test } from "./fixtures"

test("o menu leva à mesma camada nas outras jornadas e se fecha ao navegar", async ({ page }) => {
  await page.goto("/licoes/rede")
  const menu = page.getByRole("navigation", { name: "Rede nas outras jornadas" })
  await expect(menu).toBeHidden()

  await button(page, "Outras jornadas").click()
  await expect(menu.getByRole("link")).toHaveCount(JOURNEYS.length - 1)
  await expect(menu).toBeInViewport({ ratio: 1 })
  await menu.getByRole("link", { name: "Ver no ping" }).click()
  await expect(page).toHaveURL("/ping/rede")
  await expect(menu.filter({ visible: true })).toHaveCount(0)

  await button(page, "Outras jornadas").filter({ visible: true }).click()
  await menu.filter({ visible: true }).getByRole("link", { name: "Ver na página" }).click()
  await expect(page).toHaveURL("/licoes/rede")
  await expect(menu.filter({ visible: true })).toHaveCount(0)
})

test("cada missão pertence a uma só lição", () => {
  const ids = JOURNEYS.flatMap(({ stops }) => stops.flatMap(({ explore }) => explore?.missions.map(({ id }) => id) ?? []))
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
})
