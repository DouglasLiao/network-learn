import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, region, test } from "./fixtures"

const lessons = journeyById("wifi").stops.filter(({ explore }) => explore)

test("a jornada do Wi-Fi é escolhida no início, e suas lições seguem nela", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("navigation", { name: "Jornadas" }).getByRole("link", { name: "O Wi-Fi" }).click()
  await expect(page).toHaveURL("/wifi")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antes do primeiro clique")

  await page.locator("#wifi-fisica").getByRole("link", { name: "Explorar no simulador" }).click()
  for (const [i, { name, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name)
    if (i < lessons.length - 1) await page.getByRole("link", { name: /^Próxima lição/ }).click()
  }
})

test("Wi-Fi no Enlace: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/wifi/enlace")
  const talk = region(page, "Conversa")
  const typed = page.getByRole("textbox", { name: "Senha que você digita" })

  await typed.fill("sol12346")
  await button(page, "Conectar").click()
  await expect(talk).toContainText("percebida na 2 de 4", { timeout: 20_000 })
  await expectMissions(page, 1)

  await typed.fill("sol12345")
  await button(page, "Conectar").click()
  await expect(talk).toContainText("Conectado", { timeout: 20_000 })
  await expect(region(page, "Chaves")).toContainText("3d 5d 92 47 73 ae")
  await button(page, "Testar a lista de Eva").click()
  await expect(talk).toContainText("Eva descobriu: sol12345")

  await page.getByRole("combobox", { name: "Senha da rede" }).selectOption("strong")
  await button(page, "Conectar").click()
  await expect(talk).toContainText("Conectado", { timeout: 20_000 })
  await button(page, "Testar a lista de Eva").click()
  await expect(talk).toContainText("A lista de Eva falhou")
  await expectMissions(page, 3)
})

test("Wi-Fi na Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/wifi/rede")
  const talk = region(page, "Conversa")
  await page.getByRole("slider").fill("2")

  await button(page, "Ligar: Notebook").click()
  await expect(talk).toContainText("Notebook ganhou 192.168.0.100", { timeout: 15_000 })
  await expect(talk.getByRole("row")).toHaveCount(5)
  await button(page, "Desligar: Notebook").click()
  await button(page, "Ligar: Notebook").click()
  await expect(talk).toContainText("Notebook voltou com 192.168.0.100", { timeout: 15_000 })
  await expectMissions(page, 2)

  await button(page, "Ligar: Celular").click()
  await expect(talk).toContainText("Celular ganhou", { timeout: 15_000 })
  await button(page, "Ligar: TV").click()
  await expect(talk).toContainText("TV ficou sem endereço", { timeout: 15_000 })
  await button(page, "Desligar: Celular").click()
  await button(page, "Esperar 30 min").click()
  await button(page, "Esperar 30 min").click()
  await button(page, "Tentar de novo: TV").click()
  await expect(talk).toContainText("TV ganhou 192.168.0.101", { timeout: 15_000 })
  await expectMissions(page, 3)
})
