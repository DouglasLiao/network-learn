import { journeyById } from "@/content/journeys"

import { button, expect, expectMissions, LAYER_NAMES, region, STOP_TEXTS, test } from "./fixtures"

const { stops } = journeyById("video")
const lessons = stops.filter(({ explore }) => explore)

test("a jornada do vídeo rola pelas próprias paradas, e as lições seguem nela", async ({ page }) => {
  await page.goto("/video")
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

test("Vídeo na Aplicação: as três missões podem ser cumpridas", async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto("/video/aplicacao")
  const network = page.getByRole("combobox", { name: "Rede" })
  const quality = page.getByRole("combobox", { name: "Qualidade" })
  const video = region(page, "Vídeo")
  const stored = page.locator(".node-label-plate", { hasText: /^(2[4-9]|30) s guardados$/ })

  await network.selectOption({ label: "2 Mb/s" })
  await quality.selectOption({ label: "4K, 16 Mb/s" })
  await button(page, "Assistir").click()
  await expect(video).toContainText("Travou", { timeout: 30_000 })
  await expectMissions(page, 1)

  await button(page, "Recomeçar").click()
  await expect(video).toContainText("Pronto para assistir")
  await network.selectOption({ label: "7 Mb/s" })
  await quality.selectOption({ label: "Automática" })
  await button(page, "Assistir").click()
  await expect(stored).toBeVisible({ timeout: 30_000 })
  await network.selectOption({ label: "2 Mb/s" })
  await expect(video).toContainText("Baixando em 360p", { timeout: 20_000 })
  await network.selectOption({ label: "7 Mb/s" })
  await expect(video).toContainText("Fim, sem travar", { timeout: 60_000 })
  await expectMissions(page, 2)

  await button(page, "Assistir de novo").click()
  await expect(stored).toBeVisible({ timeout: 30_000 })
  await button(page, "Pular 40 s").click()
  await expectMissions(page, 3)
})

test("Vídeo no Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/video/transporte")
  const result = region(page, "Download")
  const server = page.getByRole("combobox", { name: "Servidor" })
  const part = page.getByRole("combobox", { name: "Partes de" })

  await server.selectOption("far")
  await part.selectOption("2")
  await button(page, "Baixar").click()
  await expect(result).toContainText("Mais espera do que vídeo", { timeout: 40_000 })
  await expectMissions(page, 1)

  await server.selectOption("near")
  await button(page, "Baixar").click()
  await expect(result).toContainText("Rede bem aproveitada", { timeout: 20_000 })
  await expectMissions(page, 2)

  await server.selectOption("far")
  await button(page, "Pedidos juntos").click()
  await button(page, "Baixar").click()
  await expect(result).toContainText("Mesmo de longe", { timeout: 20_000 })
  await expectMissions(page, 3)
})

test("Vídeo na Rede: as três missões podem ser cumpridas", async ({ page }) => {
  // Nine films, one after the other.
  test.setTimeout(180_000)
  await page.goto("/video/rede")
  const result = region(page, "Pedido")
  const film = page.getByRole("combobox", { name: "Filme" })
  const resolver = page.getByRole("combobox", { name: "Resolvedor de DNS" })
  const city = page.getByRole("combobox", { name: "Sua cidade" })
  const watch = async (id: string, expected: string) => {
    await film.selectOption(id)
    await button(page, "Assistir").click()
    await expect(result).toContainText(expected, { timeout: 20_000 })
  }

  // A first request, a detour that is not a mistake and an origin that delivers by itself complete nothing.
  await watch("farol", "O filme não estava lá")
  await city.selectOption("full")
  await watch("farol", "Veio do servidor da outra cidade")
  await page.getByRole("combobox", { name: "Outra cidade" }).selectOption("down")
  await page.getByRole("combobox", { name: "Outro país" }).selectOption("down")
  await watch("farol", "Direto da origem")
  await expectMissions(page, 0)

  await city.selectOption("ready")
  await watch("farol", "já estava lá")
  await expectMissions(page, 1)

  await watch("trem", "Agora há uma cópia")
  await watch("gato", "saiu Farol de Papel")
  await expectMissions(page, 1)
  await watch("farol", "já tinha sido descartado")
  await expectMissions(page, 2)

  await page.getByRole("combobox", { name: "Outro país" }).selectOption("ready")
  await resolver.selectOption("distant-tells")
  await watch("ilha", "Veio do servidor da sua cidade")
  await expectMissions(page, 2)
  await resolver.selectOption("distant")
  await watch("ilha", "Veio do servidor do outro país")
  await expectMissions(page, 3)
})

test("Vídeo na Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto("/video/seguranca")
  const result = region(page, "Observação")
  const catalog = page.getByRole("group", { name: "Comparar com" }).getByRole("button")
  const seen = (count: number) =>
    expect(page.getByRole("img", { name: new RegExp(`Tamanhos de ${count} partes?`) })).toBeVisible({ timeout: 20_000 })
  /** Goes through the catalog until a film explains what was seen, and accuses it. */
  const accuse = async () => {
    for (const film of await catalog.all()) {
      await film.click()
      await expect(result).toContainText(/ainda serve|não é/)
      if (await result.getByText("ainda serve").isVisible()) return button(page, "É este").click()
    }
  }

  // With the vignette alone, any answer is a guess.
  await button(page, "Observar").click()
  await seen(1)
  await catalog.nth(1).click()
  await button(page, "É este").click()
  await expect(result).toContainText(/foi sorte|Errou/)
  await expectMissions(page, 0)

  await button(page, "Observar").click()
  await seen(5)
  await accuse()
  await expect(result).toContainText("Reconhecido")
  await expectMissions(page, 1)

  const padding = page.getByRole("combobox", { name: "Enchimento" })
  await padding.selectOption("1000")
  await button(page, "Observar").click()
  await seen(12)
  await accuse()
  await expect(result).toContainText("O enchimento só atrasou")
  await expectMissions(page, 2)

  await padding.selectOption("4000")
  await button(page, "Observar").click()
  await expect(result).toContainText("Dúvida até o fim", { timeout: 30_000 })
  await expectMissions(page, 3)
})

test("Vídeo no Destino: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/video/destino")
  const result = region(page, "Quadros")
  const pick = async (...frames: number[]) => {
    for (const frame of frames) await page.getByRole("button", { name: new RegExp(`^Quadro ${frame} `) }).click()
  }

  await pick(2)
  await expect(result).toContainText("Falta o 1 e o 4")
  await pick(1, 4, 2, 3, 7, 5, 6, 10, 8, 9, 12)
  await expectMissions(page, 0)
  await pick(11)
  await expectMissions(page, 1)

  // Right frame, but with too many others open.
  await pick(13, 16, 19, 22, 20)
  await expect(result).toContainText("Quadro 20 aberto")
  await expectMissions(page, 1)
  await button(page, "Recomeçar").click()
  await pick(13, 16, 19, 22, 20)
  await expectMissions(page, 2)

  await button(page, "Estragar").click()
  await pick(4)
  await expect(result).toContainText("11 imagens ruins")
  await pick(2)
  await expect(result).toContainText("1 imagem ruim")
  await expectMissions(page, 2)
  await pick(1)
  await expect(result).toContainText("12 imagens ruins")
  await expectMissions(page, 3)
})
