import { JOURNEYS } from "@/content/journeys"

import { button, expect, expectMissions, region, test } from "./fixtures"

test("cada jornada tem o próprio mapa, e a cena continua a mesma entre elas", async ({ page }) => {
  await page.goto("/")
  const journeys = page.getByRole("navigation", { name: "Jornadas" })
  const canvas = page.locator("canvas")
  await expect(canvas).toBeVisible()
  // A mark on the element, which would be lost if the page created another one.
  await canvas.evaluate((element) => element.setAttribute("data-first", ""))

  const landmarks = { ping: "Seu computador", wifi: "Roteador de casa", email: "Bia", voz: "Beto", video: "Sua TV", vpn: "Servidor interno", pagina: "Servidor" }
  for (const { id, name, href } of [...JOURNEYS.slice(1), JOURNEYS[0]]) {
    await journeys.getByRole("link", { name, exact: true }).click()
    await expect(page).toHaveURL(href)
    // It arrives from the side, and ends up between the text and the menu.
    const label = page.locator(".node-label[data-visible=true]", { hasText: landmarks[id] }).first()
    await expect.poll(async () => (await label.boundingBox())?.x ?? 0, { timeout: 15_000 }).toBeGreaterThan(460)
    await expect.poll(async () => (await label.boundingBox())?.x ?? 9999, { timeout: 15_000 }).toBeLessThan(1140)
    await expect(page.locator("canvas[data-first]")).toBeVisible()
  }
})

for (const { href } of JOURNEYS) {
  test(`em ${href}, cada parada cabe numa tela baixa`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 680 })
    await page.goto(href)
    const heights = await page.locator("main > section").evaluateAll((all) => all.map(({ clientHeight }) => clientHeight))
    expect(Math.max(...heights)).toBeLessThanOrEqual(680)
  })
}

test("as lições do e-mail seguem nele, e a volta retoma a parada", async ({ page }) => {
  const lessons = JOURNEYS.find(({ id }) => id === "email")?.stops.filter(({ explore }) => explore) ?? []
  await page.goto("/email/aplicacao")
  for (const [i, { name, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name)
    if (i < lessons.length - 1) await page.getByRole("link", { name: /^Próxima lição/ }).click()
  }
  await page.getByRole("link", { name: "Jornada", exact: true }).click()
  await expect(page).toHaveURL("/email#email-destino")
  await expect(page.getByRole("heading", { name: "A caixa espera pela dona" })).toBeInViewport()
  await expect(page.locator(".node-label[data-visible=true]", { hasText: "Servidor da Bia" })).toBeVisible()
})

test("E-mail na Aplicação: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/email/aplicacao")
  const talk = region(page, "Conversa")
  const transcript = region(page, "Transcrição")

  await button(page, "Enviar").click()
  await expect(talk).toContainText("Chegou à caixa da Bia", { timeout: 30_000 })
  await expect(transcript).toContainText("354 Pode mandar")
  await expectMissions(page, 1)

  await button(page, "Derrubar servidor").click()
  await button(page, "Enviar").click()
  await expect(talk).toContainText("A mensagem espera na fila", { timeout: 15_000 })
  await button(page, "Religar servidor").click()
  await button(page, "Esperar 30 min").click()
  await expect(talk).toContainText("Foram 30 min de espera", { timeout: 30_000 })
  await expectMissions(page, 2)

  await page.getByRole("combobox", { name: "Para" }).selectOption("typo")
  await button(page, "Enviar").click()
  await expect(talk).toContainText("A mensagem voltou", { timeout: 30_000 })
  await expect(transcript).toContainText("550 Caixa inexistente")
  await expectMissions(page, 3)
})
