import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, LAYER_NAMES, region, test } from "./fixtures"

const lessons = journeyById("wifi").stops.filter(({ explore }) => explore)

test("a jornada do Wi-Fi é escolhida no início, e suas lições seguem nela", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("navigation", { name: "Jornadas" }).getByRole("link", { name: "Wi-Fi" }).click()
  await expect(page).toHaveURL("/wifi")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antes do primeiro clique")

  await page.locator("#wifi-fisica").getByRole("link", { name: "Explorar no simulador" }).click()
  for (const [i, { layer, explore }] of lessons.entries()) {
    await expect(page).toHaveURL(explore?.href ?? "")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(LAYER_NAMES[layer])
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

test("Wi-Fi na Física: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/wifi/fisica")
  const signal = region(page, "Sinal")
  const channel = page.getByRole("slider", { name: /^Canal/ })
  const column = page.getByRole("slider", { name: /^Da sala ao quintal/ })
  const row = page.getByRole("slider", { name: /^Do fundo à frente/ })
  await expect(signal).toContainText("sobra metade do tempo")

  // Moving starts the comparison over, so it does not count.
  await channel.fill("5")
  await expect(signal).toContainText("o vizinho vira ruído")
  await column.fill("7")
  await channel.fill("1")
  await expect(signal).toContainText("longe do seu canal")
  await expectMissions(page, 0)
  await channel.fill("5")
  await channel.fill("6")
  await expectMissions(page, 1)

  await button(page, "6 GHz").click()
  await expectMissions(page, 1)
  await column.fill("5")
  await row.fill("2")
  await expectMissions(page, 2)

  // Far from the router, the high band is the wrong choice.
  await button(page, "5 GHz").click()
  await column.fill("14")
  await row.fill("7")
  await expect(signal).toContainText("sem ligação")
  await expectMissions(page, 2)
  await button(page, "2,4 GHz").click()
  await channel.fill("1")
  await expectMissions(page, 3)
})

test("Wi-Fi na Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/wifi/seguranca")
  const result = region(page, "Resultado")
  const eve = region(page, "Eva")
  const network = page.getByRole("combobox", { name: "Rede" })
  const useIt = async () => {
    await button(page, "Usar a rede").click()
    await expect(result).toContainText("Gravado, mas fechado", { timeout: 20_000 })
    await button(page, "Contar a senha a Eva").click()
  }

  // Without the joining, the password is not enough.
  await page.getByRole("checkbox", { name: "Eva gravou a sua entrada" }).uncheck()
  await useIt()
  await expect(result).toContainText("Falta uma peça")
  await expectMissions(page, 0)
  await page.getByRole("checkbox", { name: "Eva gravou a sua entrada" }).check()
  await useIt()
  await expect(eve).toContainText("senha=girassol")
  await expect(eve).toContainText("cifrada pelo HTTPS")
  await expectMissions(page, 1)

  await network.selectOption("wpa3")
  await useIt()
  await expect(result).toContainText("A senha chegou tarde")
  await expect(eve).not.toContainText("senha=girassol")
  await expectMissions(page, 2)

  await button(page, "Rede gêmea").click()
  await page.getByRole("combobox", { name: "Site" }).selectOption("https")
  await page.getByRole("checkbox", { name: "Eva finge ser o site" }).check()
  await button(page, "Conectar e abrir o site").click()
  await button(page, "Continuar assim mesmo").click({ timeout: 20_000 })
  await expect(result).toContainText("Eva leu a senha do banco", { timeout: 10_000 })
  await expect(eve).toContainText("senha=orquidea")
  await expectMissions(page, 2)
  await button(page, "Conectar e abrir o site").click()
  await button(page, "Voltar").click({ timeout: 20_000 })
  await expect(result).toContainText("a senha ficou com você")
  await expectMissions(page, 3)
})

test("Wi-Fi no Destino: as três missões podem ser cumpridas", async ({ page }) => {
  test.slow()
  await page.goto("/wifi/destino")
  const diagnosis = region(page, "Diagnóstico")
  const results = page.getByRole("list", { name: "Resultados dos testes" })
  const run = async (name: string, command: string) => {
    await button(page, name).click()
    await expect(results).toContainText(command, { timeout: 20_000 })
  }
  const anotherOne = async () => {
    const next = button(page, "Outro defeito")
    await expect(next).toHaveAttribute("aria-disabled", "false", { timeout: 20_000 })
    await next.click()
    await expect(diagnosis).toContainText("Conectado, sem internet")
  }

  await button(page, "Saída errada").click()
  await expect(diagnosis).toContainText("Não é isso")
  await button(page, "DNS fora do ar").click()
  await expect(diagnosis).toContainText("no chute")
  await expectMissions(page, 0)
  await anotherOne()

  /** Reads the screen as a person would. */
  const name = async () => {
    const text = (await results.textContent()) ?? ""
    if (text.includes("169.254")) return "Sem endereço do DHCP"
    if (text.includes("192.168.0.254")) return "Saída errada"
    if (text.includes("302")) return "Portal de entrada"
    if (text.includes("503")) return "Defeito no site"
    return text.includes("resposta de 203") ? "DNS fora do ar" : "Provedor fora do ar"
  }
  for (const solved of [1, 2]) {
    await run("Ver o endereço", "ipconfig")
    await run("Ping no roteador", "ping 192.168.0.1")
    await run("Ping para fora", "ping 203")
    await run("Perguntar o nome", "nslookup")
    await run("Abrir a página", "curl")
    await button(page, await name()).click()
    await expect(diagnosis).toContainText("Provado")
    await expect(region(page, "Suspeitos")).toContainText(`${solved} de 6`)
    await expectMissions(page, 1)
    await anotherOne()
  }

  await run("Ver o endereço", "ipconfig")
  await run("Abrir a página", "curl")
  await button(page, await name()).click()
  await expectMissions(page, 3)
})
