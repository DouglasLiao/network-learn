import { JOURNEYS } from "@/content/journeys"

import { button, expect, expectMissions, JOURNEY_NAMES, LAYER_NAMES, region, test } from "./fixtures"

test("cada jornada tem o próprio mapa, e a cena continua a mesma entre elas", async ({ page }) => {
  await page.goto("/")
  const journeys = page.getByRole("navigation", { name: "Jornadas" })
  const canvas = page.locator("canvas")
  await expect(canvas).toBeVisible()
  // A mark on the element, which would be lost if the page created another one.
  await canvas.evaluate((element) => element.setAttribute("data-first", ""))

  const landmarks = { ping: "Seu computador", wifi: "Roteador de casa", email: "Bia", voz: "Beto", video: "Sua TV", vpn: "Servidor interno", pagina: "Servidor" }
  for (const { id, href } of [...JOURNEYS.slice(1), JOURNEYS[0]]) {
    await journeys.getByRole("link", { name: JOURNEY_NAMES[id].name, exact: true }).click()
    await expect(page).toHaveURL(href)
    // It arrives from the side, and ends up between the text and the menu.
    const label = page.locator(".node-label[data-visible=true] .node-label-plate", { hasText: landmarks[id] }).first()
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
  for (const [i, { layer, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(LAYER_NAMES[layer])
    if (i < lessons.length - 1) await page.getByRole("link", { name: /^Próxima lição/ }).click()
  }
  await page.getByRole("link", { name: "Jornada", exact: true }).click()
  await expect(page).toHaveURL("/email#email-destino")
  await expect(page.getByRole("heading", { name: "A caixa espera pela dona" })).toBeInViewport()
  await expect(page.locator(".node-label[data-visible=true] .node-label-plate", { hasText: "Servidor da Bia" })).toBeVisible()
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

test("E-mail no Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  // Four deliveries, line by line.
  test.slow()
  await page.goto("/email/transporte")
  const connection = region(page, "Conexão")
  const next = button(page, "Próxima linha")
  const follow = button(page, "Seguir a conexão")
  const cut = button(page, "Cortar a conexão")
  const hear = async (line: string) => {
    await expect(next).toHaveAttribute("aria-disabled", "false")
    await next.click()
    await expect(connection).toContainText(line)
    await expect(next).toHaveAttribute("aria-disabled", "false")
  }
  const crossTo = (text: string) => expect(connection).toContainText(text, { timeout: 30_000 })

  // Nothing is cut, so nothing is accomplished.
  await follow.click()
  await crossTo("Um trecho já foi")
  await follow.click()
  await crossTo("Chegou uma vez só")
  await expectMissions(page, 0)

  await button(page, "Recomeçar").click()
  await hear("Abrir a conexão TCP")
  await cut.click()
  await expect(connection).toContainText("Caiu antes do ponto final")
  await follow.click()
  await crossTo("Um trecho já foi")
  await follow.click()
  await crossTo("Chegou uma vez só")
  await expectMissions(page, 1)

  await button(page, "Recomeçar").click()
  await follow.click()
  await crossTo("Um trecho já foi")
  for (const line of ["Abrir", "220", "MAIL FROM", "250 OK", "DATA", "354", "parte 1", "parte 2", "ponto final"]) await hear(line)
  await cut.click()
  await expect(connection).toContainText("Caiu antes do 250")
  await follow.click()
  await crossTo("Chegou 2 vezes")
  await expectMissions(page, 2)

  await button(page, "Recomeçar").click()
  await follow.click()
  await crossTo("Um trecho já foi")
  for (const line of ["Abrir", "220", "MAIL FROM", "250 OK", "DATA", "354", "parte 1", "parte 2", "ponto final", "250 Guardada"]) await hear(line)
  await cut.click()
  await crossTo("Chegou uma vez só")
  await expectMissions(page, 3)
})

test("E-mail na Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/email/rede")
  const records = region(page, "Registros")
  const says = (text: string) => expect(records).toContainText(text, { timeout: 30_000 })

  await button(page, "Enviar 1").click()
  await says("Entregue ao correio1")
  await expectMissions(page, 0)

  // With both down, the site is up but is never tried.
  await button(page, "No ar: derrubar correio1").click()
  await button(page, "No ar: derrubar correio2").click()
  await button(page, "Enviar 1").click()
  await says("Pacote descartado, mensagem guardada")
  await expectMissions(page, 0)
  await button(page, "Fora do ar: religar correio2").click()
  await button(page, "Esperar 30 min").click()
  await says("O correio2 salvou a entrega")
  await expectMissions(page, 1)

  await button(page, "Fora do ar: religar correio1").click()
  await page.getByRole("combobox", { name: "Prioridade do correio2" }).selectOption("10")
  await button(page, "Enviar 6").click()
  await says("Um sorteio a cada mensagem")
  await expectMissions(page, 2)

  await button(page, "Apagar os MX").click()
  await button(page, "Enviar 1").click()
  await says("Entregue sem MX")
  await expectMissions(page, 3)
})

test("E-mail na Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/email/seguranca")
  const checks = region(page, "Conferência")
  const policy = page.getByRole("combobox", { name: "Política de casa.example" })
  const send = async (outcome: string) => {
    await button(page, "Enviar").click()
    await expect(checks).toContainText(outcome, { timeout: 30_000 })
  }

  await send("A falsa entrou")
  await expectMissions(page, 0)

  await policy.selectOption("reject")
  await page.getByRole("combobox", { name: "Envelope" }).selectOption("caza.example")
  await send("A falsa foi recusada")
  await expectMissions(page, 1)

  await button(page, "Ana").click()
  await button(page, "Encaminhar").click()
  await send("O DKIM salvou a encaminhada")
  await expectMissions(page, 2)

  await button(page, "Pôr um rodapé").click()
  await policy.selectOption("quarantine")
  await send("Honesta, e no spam")
  await expectMissions(page, 3)
})

test("E-mail no Destino: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/email/destino")
  const phone = region(page, "Celular")
  const laptop = region(page, "Computador")
  const settled = () => expect(button(page, "Recomeçar")).toHaveAttribute("aria-disabled", "false", { timeout: 30_000 })

  // In this mode the devices never learn about each other, so reading in both is not the mission.
  await button(page, "POP3, baixa e deixa").click()
  await button(page, "Buscar no celular").click()
  await settled()
  await button(page, "Buscar no computador").click()
  await settled()
  await phone.getByRole("button", { name: "Ler “Oi!”", exact: true }).click()
  await expect(phone).toContainText("Oi!: Lida")
  await expect(laptop).toContainText("Oi!: Não lida")
  await expectMissions(page, 0)

  await button(page, "IMAP").click()
  await phone.getByRole("button", { name: "Ler “Oi!”", exact: true }).click()
  await expect(laptop).toContainText("Oi!: Lida")
  await expectMissions(page, 1)

  await button(page, "Com rede: desligar no computador").click()
  await laptop.getByRole("button", { name: "Arquivar “Fotos”", exact: true }).click()
  await expect(region(page, "Servidor")).toContainText("Fotos: Não lida")
  await button(page, "Sem rede: ligar no computador").click()
  await expect(phone).toContainText("Fotos: Arquivada", { timeout: 30_000 })
  await expectMissions(page, 2)

  await button(page, "POP3, baixa e apaga").click()
  await button(page, "Buscar no celular").click()
  await settled()
  await expect(phone).toContainText("Fotos")
  await button(page, "Buscar no computador").click()
  await settled()
  await expect(laptop).toContainText("Vazio.")
  await expectMissions(page, 3)
})
