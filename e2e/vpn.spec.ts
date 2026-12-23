import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, region, test } from "./fixtures"

const { stops } = journeyById("vpn")
const lessons = stops.filter(({ explore }) => explore)

test("a jornada da VPN rola pelas próprias paradas, e as lições seguem nela", async ({ page }) => {
  await page.goto("/vpn")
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

test("VPN na Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/vpn/rede")
  const packet = region(page, "Pacote")
  const choose = (name: string, label: string) => page.getByRole("combobox", { name, exact: true }).selectOption({ label })

  await button(page, "Enviar").click()
  await expect(packet).toContainText("A internet não sabe onde fica", { timeout: 20_000 })
  await expectMissions(page, 0)

  await choose("Pela VPN", "Só a empresa")
  await expect(packet).toContainText("192.168.0.12 → 198.51.100.1")
  await button(page, "Enviar").click()
  await expect(packet).toContainText("Chegou ao servidor interno", { timeout: 20_000 })
  await expectMissions(page, 1)

  await choose("Para", "Site público")
  await button(page, "Enviar").click()
  await expect(packet).toContainText("Chegou ao site, direto", { timeout: 20_000 })
  await expectMissions(page, 2)

  await choose("Pela VPN", "Tudo")
  await choose("Tamanho", "1500 bytes")
  await button(page, "Enviar").click()
  await expect(packet).toContainText("Não coube no túnel", { timeout: 20_000 })
  await choose("Tamanho", "1400 bytes")
  await button(page, "Enviar").click()
  await expect(packet).toContainText("Chegou ao site, pela empresa", { timeout: 20_000 })
  await expectMissions(page, 3)
})

test("VPN na Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/vpn/seguranca")
  const gateway = region(page, "Gateway")
  const eve = page.getByRole("combobox", { name: "Eva" })

  await eve.selectOption({ label: "Altera" })
  await button(page, "Enviar").click()
  await expect(gateway).toContainText("O servidor foi enganado", { timeout: 20_000 })
  await expectMissions(page, 0)

  await button(page, "AH").click()
  await button(page, "Enviar").click()
  await expect(gateway).toContainText("O gateway notou a mudança", { timeout: 20_000 })
  await expectMissions(page, 1)

  await button(page, "ESP").click()
  await eve.selectOption({ label: "Segura" })
  await button(page, "Enviar").click()
  await expect(gateway).toContainText("Eva está com um pacote", { timeout: 20_000 })
  await button(page, "Mais 8").click()
  await expect(gateway.getByRole("listitem").filter({ hasText: "9, recebido" })).toBeVisible({ timeout: 20_000 })
  await button(page, "Repetir").click()
  await expect(gateway).toContainText("A cópia foi barrada", { timeout: 20_000 })
  await expectMissions(page, 2)
  await button(page, "Soltar").click()
  await expect(gateway).toContainText("Um pacote bom ficou de fora", { timeout: 20_000 })
  await expectMissions(page, 3)
})
