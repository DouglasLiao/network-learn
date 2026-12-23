import type { Page } from "@playwright/test"

import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, region, test } from "./fixtures"

const { stops } = journeyById("ping")
const lessons = stops.filter(({ explore }) => explore)

test("o seletor troca de jornada, e cada uma rola pelas próprias paradas", async ({ page }) => {
  await page.goto("/")
  const journeys = page.getByRole("navigation", { name: "Jornadas" })
  await journeys.getByRole("link", { name: "Um ping" }).click()
  await expect(page).toHaveURL("/ping")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tem alguém aí?")
  await expect(journeys.getByRole("link", { name: "Um ping" })).toHaveAttribute("aria-current", "page")

  const menu = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(menu).toHaveText(stops.map(({ name }) => name))
  for (const i of [1, 2, stops.length - 1]) {
    await menu.nth(i).click()
    await expect(page).toHaveURL(`/ping#${stops[i].id}`)
    await expect(menu.nth(i)).toHaveAttribute("aria-current", "step")
    await expect(page.getByRole("heading", { name: stops[i].title })).toBeInViewport()
  }

  await menu.first().click()
  await expect(menu.first()).toHaveAttribute("aria-current", "step")
  await page.getByRole("button", { name: "Como funciona" }).click()
  await expect(page.getByRole("dialog", { name: "Como funciona" })).toBeVisible()
  await page.keyboard.press("Escape")

  await journeys.getByRole("link", { name: "Uma página" }).click()
  await expect(page).toHaveURL("/")
  await expect(menu).toHaveCount(8)
  await menu.nth(3).click()
  await expect(page).toHaveURL("/#rede")
  await expect(menu.nth(3)).toHaveAttribute("aria-current", "step")
})

test("as lições do ping seguem na jornada do ping", async ({ page }) => {
  await page.goto("/ping/rede")
  for (const [i, { name, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name)
    const next = page.getByRole("link", { name: /^Próxima lição/ })
    if (i < lessons.length - 1) await next.click()
    else await expect(next).toHaveCount(0)
  }
  await page.getByRole("link", { name: "Jornada", exact: true }).click()
  await expect(page).toHaveURL("/ping#ping-destino")
})

test("Rede e Destino levam à mesma camada na outra jornada", async ({ page }) => {
  await page.goto("/licoes/rede")
  await page.getByRole("link", { name: "Ver no ping" }).click()
  await expect(page).toHaveURL("/ping/rede")
  await page.getByRole("link", { name: "Ver na página" }).click()
  await expect(page).toHaveURL("/licoes/rede")
  // Physics has one simulator for every journey.
  await page.goto("/ping/fisica")
  await expect(page.getByRole("link", { name: /^Ver / })).toHaveCount(0)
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
