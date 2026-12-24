import { SENTENCES } from "@/constants/voice"
import { journeyById } from "@/content/journeys"
import { sentenceOf } from "@/engines/voice/wiretap"
import texts from "@/messages/pt-BR/voice-security.json"

import { button, expect, expectMissions, LAYER_NAMES, region, STOP_TEXTS, test } from "./fixtures"

/** Text of one of the sentences that Beto may say. */
const sentenceText = (index: number) => texts.lab.tap.sentences[SENTENCES[index].id]

const { stops } = journeyById("voz")
const lessons = stops.filter(({ explore }) => explore)

test("a jornada da voz rola pelas próprias paradas, e as lições seguem nela", async ({ page }) => {
  await page.goto("/voz")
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

test("Voz na Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/voz/rede")
  const line = region(page, "Fila")
  const run = async () => {
    await button(page, "Tocar").click()
    await button(page, "Ir ao fim").click()
  }
  const link = page.getByRole("combobox", { name: "Enlace" })
  const calls = page.getByRole("combobox", { name: "Ligações" })

  // On a fast link the queue drains at once, and nothing is achieved.
  await run()
  await expect(line).toContainText("A voz passa quase sem esperar")
  await expectMissions(page, 0)

  await link.selectOption("1000")
  await run()
  await expect(line).toContainText("A voz espera atrás do download")
  await expectMissions(page, 1)

  // With priority the same link is no trouble. A slower one still is.
  await button(page, "Voz primeiro").click()
  await run()
  await expect(line).toContainText("A voz passa quase sem esperar")
  await expectMissions(page, 1)
  await link.selectOption("512")
  await run()
  await expect(line).toContainText("Primeira da fila, e ainda espera")
  await expectMissions(page, 2)

  await button(page, "Meio a meio").click()
  await link.selectOption("1000")
  await run()
  await expect(line).toContainText("A voz passa quase sem esperar")
  await expectMissions(page, 2)
  await calls.selectOption("10")
  await run()
  await expect(line).toContainText("Metade foi pouco para tanta voz")
  await expectMissions(page, 3)
})

test("Voz na Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/voz/seguranca")
  const way = region(page, "Caminho")
  const network = page.getByRole("combobox", { name: "Rede do Beto" })
  const offer = page.getByRole("combobox", { name: "Endereço no convite" })
  const press = async (...names: string[]) => {
    for (const name of names) {
      await expect(button(page, name)).toHaveAttribute("aria-disabled", "false", { timeout: 20_000 })
      await button(page, name).click()
    }
  }
  const settled = (text: string) => expect(way).toContainText(text, { timeout: 20_000 })

  // The address of the device takes the voice nowhere, or to one side only.
  await press("Ligar", "Você fala", "Beto fala")
  await settled("Ninguém se ouve")
  await expect(button(page, "Você fala")).toHaveAttribute("aria-disabled", "false", { timeout: 20_000 })
  await network.selectOption("public")
  await press("Ligar", "Você fala", "Beto fala")
  await settled("Voz de um lado só")
  await expectMissions(page, 0)

  await expect(button(page, "Você fala")).toHaveAttribute("aria-disabled", "false", { timeout: 20_000 })
  await network.selectOption("strict")
  await offer.selectOption("stun")
  await press("Ligar", "Você fala", "Beto fala")
  await settled("O STUN não bastou")
  await expectMissions(page, 0)
  await offer.selectOption("relay")
  await press("Ligar", "Você fala", "Beto fala")
  await settled("Os dois se ouvem, pelo repasse")
  await expectMissions(page, 1)

  await network.selectOption("common")
  await offer.selectOption("stun")
  await press("Ligar", "Você fala")
  await settled("Barrado, mas não à toa")
  await press("Beto fala", "Você fala")
  await settled("Os dois se ouvem, direto")
  await expectMissions(page, 2)

  await button(page, "Quem escuta").click()
  const conversation = region(page, "Ligação")
  const listen = async (name: string) => {
    await button(page, name).click()
    await button(page, "Ir ao fim").click()
  }
  await listen("Escutar")
  await expect(conversation).toContainText(`Eva ouviu: “${sentenceText(sentenceOf(0))}”`)

  // Every change is another call. With packets of a single size, a right guess is luck and does not count.
  await button(page, "SRTP").click()
  await listen("Escutar")
  await expect(conversation).toContainText("Eva só ouviu chiado")
  await button(page, sentenceText(sentenceOf(1))).click()
  await expect(conversation).toContainText("Acertou, por sorte")
  await expectMissions(page, 2)

  await button(page, "Taxa variável").click()
  await listen("Escutar")
  await button(page, sentenceText((sentenceOf(2) + 1) % SENTENCES.length)).click()
  await expect(conversation).toContainText("Errou desta vez")
  // The first guess is the only one.
  await button(page, sentenceText(sentenceOf(2))).click({ force: true })
  await expectMissions(page, 2)
  await listen("Escutar outra")
  await button(page, sentenceText(sentenceOf(3))).click()
  await expect(conversation).toContainText("Acertou sem quebrar a cifra")
  await expectMissions(page, 3)
})

test("Voz no Destino: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/voz/destino")
  const speech = region(page, "Fala")
  const run = async () => {
    await button(page, "Falar").click()
    await button(page, "Ir ao fim").click()
  }

  await run()
  await expect(speech).toContainText("A espera não acompanhou a rede")
  await expectMissions(page, 0)

  await page.getByRole("slider", { name: /^Espera/ }).fill("180")
  await run()
  await expect(speech).toContainText("Fala salva, conversa arrastada")
  await expectMissions(page, 1)

  await button(page, "Adaptada").click()
  await page.getByRole("slider", { name: /^Margem/ }).fill("0")
  await run()
  await expect(speech).toContainText("Margem de menos")
  await expectMissions(page, 1)
  await page.getByRole("slider", { name: /^Margem/ }).fill("4")
  await run()
  await expect(speech).toContainText("Ela mudou junto com a rede")
  await expectMissions(page, 2)

  await page.getByRole("combobox", { name: "Rede" }).selectOption("calm")
  await page.getByRole("combobox", { name: "Faltas" }).selectOption("repeat")
  await page.getByRole("combobox", { name: "Perda" }).selectOption("spread")
  await run()
  await expect(speech).toContainText("As faltas ficaram disfarçadas")
  await expectMissions(page, 2)
  await page.getByRole("combobox", { name: "Perda" }).selectOption("burst")
  await run()
  await expect(speech).toContainText("O disfarce tem limite")
  await expectMissions(page, 3)
})
