import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, region, test } from "./fixtures"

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

test("Voz na Aplicação: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/voz/aplicacao")
  const talk = region(page, "Conversa")
  const transcript = region(page, "Transcrição")

  await button(page, "Ligar").click()
  await expect(talk).toContainText("Está tocando", { timeout: 20_000 })
  await button(page, "Beto recusa").click()
  await expect(talk).toContainText("O Beto recusou", { timeout: 20_000 })
  await expect(transcript).toContainText("486 Ocupado")
  await expectMissions(page, 0)

  await button(page, "Ligar").click()
  await button(page, "Beto atende").click({ timeout: 20_000 })
  await expect(talk).toContainText("192.0.2.10 ↔ 203.0.113.20", { timeout: 20_000 })
  await expectMissions(page, 1)
  await button(page, "Desligar").click()
  await expect(talk).toContainText("Ligação encerrada", { timeout: 20_000 })

  await page.getByRole("combobox", { name: "Telefone do Beto" }).selectOption("work")
  await expect(talk).toContainText("O Beto mudou o registro", { timeout: 20_000 })
  await button(page, "Ligar").click()
  await button(page, "Beto atende").click({ timeout: 20_000 })
  await expect(talk).toContainText("192.0.2.10 ↔ 198.51.100.7", { timeout: 20_000 })
  await expectMissions(page, 2)
  await button(page, "Desligar").click()
  await expect(talk).toContainText("Ligação encerrada", { timeout: 20_000 })

  await page.getByRole("combobox", { name: "Formatos dele" }).selectOption("other")
  await button(page, "Ligar").click()
  await expect(talk).toContainText("Sem formato em comum", { timeout: 20_000 })
  await expectMissions(page, 3)
})

test("Voz no Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/voz/transporte")
  const speech = region(page, "Fala")
  const play = () => button(page, "Tocar").click()
  const slider = (name: RegExp) => page.getByRole("slider", { name })

  await play()
  await expect(speech).toContainText("Chegaram depois da hora", { timeout: 25_000 })
  await expectMissions(page, 0)

  await slider(/^Espera/).fill("50")
  await expect(speech).toContainText("Pronto para tocar")
  await play()
  await expect(speech).toContainText("Boa conversa", { timeout: 25_000 })
  await expectMissions(page, 1)

  await button(page, "Com cópia").click()
  await slider(/^Perda/).fill("10")
  await slider(/^Espera/).fill("70")
  await play()
  await expect(speech).toContainText("Boa conversa", { timeout: 25_000 })
  await expectMissions(page, 2)

  await button(page, "Como o TCP").click()
  await play()
  await expect(speech).toContainText("Nada se perdeu, mas chegou tarde", { timeout: 25_000 })
  await expectMissions(page, 3)
})
