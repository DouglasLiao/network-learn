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

test("o fundo do simulador tem a cor da jornada", async ({ page }) => {
  for (const { ground, stops } of JOURNEYS) {
    const href = stops.find(({ explore }) => explore)?.explore?.href ?? ""
    await page.goto(href)
    const colors = await page.getByRole("region", { name: "Simulação" }).evaluate((stage, token) => {
      const sample = document.createElement("i")
      sample.style.backgroundColor = `var(--color-${token})`
      document.body.append(sample)
      const seen = [stage, sample].map((element) => getComputedStyle(element).backgroundColor)
      sample.remove()
      return seen
    }, ground)
    expect(colors[0], href).toBe(colors[1])
  }
})
