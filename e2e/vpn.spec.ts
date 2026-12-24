import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, LAYER_NAMES, region, STOP_TEXTS, test } from "./fixtures"

const { stops } = journeyById("vpn")
const lessons = stops.filter(({ explore }) => explore)

test("a jornada da VPN rola pelas próprias paradas, e as lições seguem nela", async ({ page }) => {
  await page.goto("/vpn")
  const menu = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(menu).toHaveText(stops.map(({ layer }) => LAYER_NAMES[layer]))
  for (const [i, { id }] of stops.entries()) {
    await menu.nth(i).click()
    await expect(menu.nth(i)).toHaveAttribute("aria-current", "step")
    await expect(page.locator(`#${id}`).getByRole("heading", { name: STOP_TEXTS[id].title })).toBeInViewport()
  }

  await page.locator(`#${lessons[0].id}`).getByRole("link", { name: "Explorar no simulador" }).click()
  for (const [i, { layer, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(LAYER_NAMES[layer])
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

test("VPN na Aplicação: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/vpn/aplicacao")
  const names = region(page, "Nomes")
  const choose = (name: string, label: string) => page.getByRole("combobox", { name, exact: true }).selectOption({ label })
  const visit = async (site: string, outcome: string) => {
    await choose("Site", site)
    await button(page, "Abrir").click()
    await expect(names).toContainText(outcome, { timeout: 30_000 })
  }

  // The public DNS does not know the internal name, and the café still learned it.
  await visit("intranet.empresa.example", "O nome não foi encontrado")
  await expect(names.getByRole("row", { name: /Café/ })).toContainText("Sabe o nome, pela pergunta")
  await visit("www.empresa.example", "Abriu a versão pública")
  await visit("jornal.example", "Abriu sem passar pela empresa")
  await expectMissions(page, 0)

  await choose("Quem traduz", "Dividido")
  await visit("www.empresa.example", "Abriu o servidor interno")
  await expectMissions(page, 1)
  await visit("jornal.example", "Abriu sem passar pela empresa")
  await expectMissions(page, 2)

  await choose("Pela VPN", "Tudo")
  await choose("Quem traduz", "DNS da empresa")
  await visit("jornal.example", "O café não viu nome nenhum")
  await expectMissions(page, 2)
  await choose("Quem traduz", "DNS do café")
  await visit("jornal.example", "O nome vazou")
  await expectMissions(page, 3)
})

test("VPN no Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/vpn/transporte")
  const download = region(page, "Download")
  const run = async (carrier: string, outcome: string | RegExp) => {
    await button(page, carrier).click()
    await expect(download).toContainText("Pronto para baixar")
    await button(page, "Baixar").click()
    await expect(download).toContainText(outcome, { timeout: 45_000 })
  }

  await run("Sobre TCP", /Pronto em \d/)
  await expectMissions(page, 0)
  await run("Sobre UDP", "Quase um empate")
  await expectMissions(page, 1)

  // With a single download, the losses hurt both tunnels alike.
  await page.getByRole("slider", { name: /^Perda/ }).fill("2")
  await button(page, "1 download").click()
  await run("Sobre TCP", /Pronto em \d/)
  await run("Sobre UDP", "Quase um empate")
  await expectMissions(page, 1)

  await button(page, "4 downloads").click()
  await run("Sobre TCP", /% dos arquivos passou duas vezes/)
  await expectMissions(page, 2)
  await run("Sobre UDP", /Sobre TCP, [\d,]+ vezes mais lento/)
  await expectMissions(page, 3)
})

test("VPN no Destino: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/vpn/destino")
  const inspection = region(page, "Inspeção")
  const tryKey = (partner: string) => button(page, `Usar a chave de ${partner}`).click()

  await expect(button(page, "Entregar")).toHaveAttribute("aria-disabled", "true")
  await tryKey("Filial")
  await expect(inspection).toContainText("Essa chave não serve")
  await tryKey("Notebook da Ana")
  await expect(inspection).toContainText("10.8.0.7")
  await button(page, "Entregar").click()
  await expect(inspection).toContainText("Entregue, e lido no caminho")
  await expect(region(page, "Rede interna")).toContainText("GET /salarios")
  await expectMissions(page, 1)

  // Letting the forged packet in is a mistake, and does not count.
  const forged = async (decision: string, outcome: string) => {
    await button(page, "Próximo pacote").click()
    await tryKey("Filial")
    await button(page, decision).click()
    await expect(inspection).toContainText(outcome)
  }
  await forged("Entregar", "Esse não podia entrar")
  await expectMissions(page, 1)

  await button(page, "Próximo pacote").click()
  await tryKey("Notebook da Ana")
  await tryKey("Filial")
  await expect(button(page, "Entregar")).toHaveAttribute("aria-disabled", "true")
  await button(page, "Descartar").click()
  await expect(inspection).toContainText("Nenhum acordo tem esse SPI")

  await button(page, "Site com HTTPS").click()
  await forged("Entregar", "Entregue, e fechado até o fim")
  await expectMissions(page, 2)

  await button(page, "Próximo pacote").click()
  await tryKey("Notebook da Ana")
  await button(page, "Descartar").click()
  await expect(inspection).toContainText("não dava direito a esse destino")
  await expectMissions(page, 3)
})
