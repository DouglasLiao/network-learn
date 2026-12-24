import type { Page } from "@playwright/test"

import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, LAYER_NAMES, region, STOP_TEXTS, test } from "./fixtures"

const { stops } = journeyById("ping")
const lessons = stops.filter(({ explore }) => explore)

test("o seletor troca de jornada, e cada uma rola pelas próprias paradas", async ({ page }) => {
  await page.goto("/")
  const journeys = page.getByRole("navigation", { name: "Jornadas" })
  await journeys.getByRole("link", { name: "Ping" }).click()
  await expect(page).toHaveURL("/ping")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tem alguém aí?")
  await expect(journeys.getByRole("link", { name: "Ping" })).toHaveAttribute("aria-current", "page")

  const menu = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(menu).toHaveText(stops.map(({ layer }) => LAYER_NAMES[layer]))
  for (const i of [1, 2, stops.length - 1]) {
    await menu.nth(i).click()
    await expect(page).toHaveURL(`/ping#${stops[i].id}`)
    await expect(menu.nth(i)).toHaveAttribute("aria-current", "step")
    await expect(page.getByRole("heading", { name: STOP_TEXTS[stops[i].id].title })).toBeInViewport()
  }

  await menu.first().click()
  await expect(menu.first()).toHaveAttribute("aria-current", "step")
  await page.getByRole("button", { name: "Como funciona" }).click()
  await expect(page.getByRole("dialog", { name: "Como funciona" })).toBeVisible()
  await page.keyboard.press("Escape")

  await journeys.getByRole("link", { name: "Página" }).click()
  await expect(page).toHaveURL("/")
  await expect(menu).toHaveCount(8)
  await menu.nth(3).click()
  await expect(page).toHaveURL("/#rede")
  await expect(menu.nth(3)).toHaveAttribute("aria-current", "step")
})

test("as lições do ping seguem na jornada do ping", async ({ page }) => {
  await page.goto("/ping/rede")
  for (const [i, { layer, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(LAYER_NAMES[layer])
    const next = page.getByRole("link", { name: /^Próxima lição/ })
    if (i < lessons.length - 1) await next.click()
    else await expect(next).toHaveCount(0)
  }
  await page.getByRole("link", { name: "Jornada", exact: true }).click()
  await expect(page).toHaveURL("/ping#ping-destino")
})

test("Ping na Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/ping/rede")
  const talk = region(page, "Conversa")
  await button(page, "Enviar ping").click()
  await expect(talk).toContainText("loja.example respondeu", { timeout: 15_000 })
  await expect(talk).toContainText("São 4 roteadores")

  await page.getByRole("slider", { name: /TTL/ }).fill("2")
  await button(page, "Enviar ping").click()
  await expect(talk).toContainText("Provedor respondeu", { timeout: 15_000 })
  await expectMissions(page, 1)

  await page.getByRole("combobox", { name: "Alvo" }).selectOption("banco.example")
  await page.getByRole("slider", { name: /TTL/ }).fill("8")
  await button(page, "Enviar ping").click()
  await expect(talk).toContainText("Ninguém respondeu", { timeout: 15_000 })
  await button(page, "Testar porta 443").click()
  await expect(talk).toContainText("A porta 443 está aberta", { timeout: 15_000 })
  await expectMissions(page, 2)

  await button(page, "Traceroute").click()
  await page.getByRole("combobox", { name: "Alvo" }).selectOption("loja.example")
  await button(page, "Traçar rota").click()
  await expectMissions(page, 3)
  await expect(region(page, "Resultado").getByRole("row")).toHaveCount(6)
  await expect(region(page, "Resultado")).toContainText("não respondeu")
})

const choose = (page: Page, field: string, option: string) =>
  page.getByRole("group", { name: field }).getByRole("radio", { name: option }).check()

test("Ping no Destino: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/ping/destino")
  const answer = region(page, "Resposta")
  const send = () => button(page, "Enviar resposta").click()

  await send()
  await expect(answer).toContainText("A resposta não saiu do servidor")
  await choose(page, "Endereços IP", "Trocar entre si")
  await choose(page, "Tipo", "Mudar para 0")
  await send()
  await expect(answer).toContainText("a soma não confere", { timeout: 15_000 })
  await expectMissions(page, 1)

  await choose(page, "Checksum", "Recalcular")
  await choose(page, "Identificador", "Sortear outro")
  await send()
  await expect(answer).toContainText("Ninguém esperava", { timeout: 15_000 })
  await choose(page, "Identificador", "Manter")
  await send()
  await expect(answer).toContainText("O ping reconheceu a resposta", { timeout: 15_000 })
  await expectMissions(page, 3)
})

test("Ping no Enlace: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/ping/enlace")
  const talk = region(page, "Conversa")
  const table = region(page, "Tabela")
  const ping = async (target: string, title: string) => {
    await page.getByRole("combobox", { name: "Alvo" }).selectOption(target)
    await button(page, "Enviar ping").click()
    await expect(talk.getByRole("heading")).toHaveText(title, { timeout: 25_000 })
  }

  await ping("nobody", "Host inacessível")
  await expect(table).toContainText("De 192.168.0.10: host inacessível")
  await ping("tv", "TV respondeu")
  await expect(table).toContainText("00:00:5e:00:53:30")
  await expect(table).toContainText("Resposta de 192.168.0.30: 1,2 ms")
  await expectMissions(page, 0)
  await ping("tv", "TV respondeu")
  await expect(table).toContainText("Resposta de 192.168.0.30: 0,6 ms")
  await expectMissions(page, 1)

  await ping("shop", "loja.example respondeu")
  await expectMissions(page, 1)
  await ping("blog", "blog.example respondeu")
  await expect(table).toContainText("Roteador de casa")
  await expectMissions(page, 2)

  await button(page, "Desligar a TV").click()
  await ping("tv", "Esgotado o tempo")
  await expectMissions(page, 2)
  await button(page, "Esperar 1 minuto").click()
  await expect(table).not.toContainText("00:00:5e:00:53:30")
  await ping("tv", "Host inacessível")
  await expectMissions(page, 3)
})

test("Ping na Física: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/ping/fisica")
  const time = region(page, "Tempo")
  const choose = (name: string, option: string) => page.getByRole("combobox", { name }).selectOption({ label: option })
  const ping = async (result: string) => {
    await button(page, "Enviar ping").click()
    await expect(time.getByRole("heading")).toHaveText(`O ping levou ${result}`, { timeout: 25_000 })
  }

  await ping("10,1 ms")
  // Another distance does not count as the same ping with more rate.
  await choose("Taxa", "100 Mb/s")
  await choose("Distância", "100 km")
  await ping("1 ms")
  await expectMissions(page, 0)
  await choose("Distância", "1.000 km")
  await ping("10 ms")
  await expectMissions(page, 1)

  await choose("Taxa", "56 kb/s")
  await choose("Pacote", "1.500 bytes")
  await ping("439 ms")
  await expect(time).toContainText("demorou mais que a viagem")
  await expectMissions(page, 2)

  await choose("Distância", "10.000 km")
  await choose("Pacote", "84 bytes")
  await choose("Taxa", "1 Gb/s")
  await ping("100 ms")
  await button(page, "Satélite alto").click()
  await ping("477 ms")
  await expectMissions(page, 2)
  await button(page, "Satélite baixo").click()
  await ping("79,8 ms")
  await expectMissions(page, 3)
})

const filterLab = (page: Page) => ({
  results: region(page, "Resultados"),
  rule: (name: RegExp, action: string) => page.getByRole("combobox", { name }).selectOption(action),
  run: async (name: string, title: string) => {
    await button(page, name).click()
    await expect(region(page, "Teste").getByRole("heading")).toHaveText(title, { timeout: 30_000 })
  },
})

test("Ping na Segurança: sem filtro nenhum, ou bloqueando tudo, nenhum equilíbrio", async ({ page }) => {
  await page.goto("/ping/seguranca")
  const { results, rule, run } = filterLab(page)
  await run("Varredura", "A varredura achou os 5")
  await run("Inundação", "O servidor ficou ocupado respondendo")
  await run("Página pesada", "A página chegou")
  await run("Traceroute", "O caminho apareceu inteiro")
  await expect(results).toContainText("Provedor, Trânsito, De fora")

  await rule(/^Pedido de eco/, "block")
  await expect(results.getByText("Sem teste")).toHaveCount(4)
  await rule(/^Tempo excedido/, "block")
  await run("Inundação", "Nada entrou")
  await run("Varredura", "A varredura não achou ninguém")
  await run("Traceroute", "Traceroute com asteriscos")
  await expect(results).toContainText("*, *, De fora")
  await expectMissions(page, 0)
})

test("Ping na Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/ping/seguranca")
  const { rule, run } = filterLab(page)
  await rule(/^Pedido de eco/, "limit")
  await run("Inundação", "Só 14 entraram")
  await expectMissions(page, 1)

  await rule(/^Pacote grande/, "block")
  await run("Página pesada", "Abriu e travou")
  await expectMissions(page, 2)

  await rule(/^Pedido de eco/, "block")
  await rule(/^Pacote grande/, "allow")
  await run("Varredura", "A varredura não achou ninguém")
  await run("Página pesada", "A página chegou")
  await expectMissions(page, 2)
  await run("Traceroute", "Escondida e funcionando")
  await expectMissions(page, 3)
})

test("a velocidade escolhida muda a duração da simulação", async ({ page }) => {
  await page.goto("/ping/rede")
  const timeAt = async (speed: string) => {
    await page.getByRole("combobox", { name: "Velocidade" }).selectOption(speed)
    const send = button(page, "Enviar ping")
    const start = Date.now()
    await send.click()
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute("aria-disabled", "false", { timeout: 40_000 })
    return Date.now() - start
  }
  // Four times apart, with room for a slow machine.
  expect(await timeAt("0.5")).toBeGreaterThan(2 * (await timeAt("2")))
})
