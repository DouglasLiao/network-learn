import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, region, test } from "./fixtures"

const { stops } = journeyById("video")
const lessons = stops.filter(({ explore }) => explore)

test("a jornada do vídeo rola pelas próprias paradas, e as lições seguem nela", async ({ page }) => {
  await page.goto("/video")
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

test("Vídeo na Aplicação: as três missões podem ser cumpridas", async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto("/video/aplicacao")
  const network = page.getByRole("combobox", { name: "Rede" })
  const quality = page.getByRole("combobox", { name: "Qualidade" })
  const video = region(page, "Vídeo")
  const stored = page.locator(".node-label", { hasText: /^(2[4-9]|30) s guardados$/ })

  await network.selectOption({ label: "2 Mb/s" })
  await quality.selectOption({ label: "4K, 16 Mb/s" })
  await button(page, "Assistir").click()
  await expect(video).toContainText("Travou", { timeout: 30_000 })
  await expectMissions(page, 1)

  await button(page, "Recomeçar").click()
  await expect(video).toContainText("Pronto para assistir")
  await network.selectOption({ label: "7 Mb/s" })
  await quality.selectOption({ label: "Automática" })
  await button(page, "Assistir").click()
  await expect(stored).toBeVisible({ timeout: 30_000 })
  await network.selectOption({ label: "2 Mb/s" })
  await expect(video).toContainText("Baixando em 360p", { timeout: 20_000 })
  await network.selectOption({ label: "7 Mb/s" })
  await expect(video).toContainText("Fim, sem travar", { timeout: 60_000 })
  await expectMissions(page, 2)

  await button(page, "Assistir de novo").click()
  await expect(stored).toBeVisible({ timeout: 30_000 })
  await button(page, "Pular 40 s").click()
  await expectMissions(page, 3)
})

test("Vídeo no Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/video/transporte")
  const result = region(page, "Download")
  const server = page.getByRole("combobox", { name: "Servidor" })
  const part = page.getByRole("combobox", { name: "Partes de" })

  await server.selectOption("far")
  await part.selectOption("2")
  await button(page, "Baixar").click()
  await expect(result).toContainText("Mais espera do que vídeo", { timeout: 40_000 })
  await expectMissions(page, 1)

  await server.selectOption("near")
  await button(page, "Baixar").click()
  await expect(result).toContainText("Rede bem aproveitada", { timeout: 20_000 })
  await expectMissions(page, 2)

  await server.selectOption("far")
  await button(page, "Pedidos juntos").click()
  await button(page, "Baixar").click()
  await expect(result).toContainText("Mesmo de longe", { timeout: 20_000 })
  await expectMissions(page, 3)
})
