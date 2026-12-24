import AxeBuilder from "@axe-core/playwright"
import { test as plainTest } from "@playwright/test"

import { LESSONS } from "@/content/lessons"

import { expect, LAYER_NAMES, test } from "./fixtures"

test("a rolagem marca a lição atual e o botão abre o simulador dela", async ({ page }) => {
  await page.goto("/")
  const lessons = page.getByRole("navigation", { name: "Lições" })
  await expect(page.getByRole("link", { name: "Explorar no simulador" })).toHaveCount(LESSONS.length)

  for (const { id, layer } of LESSONS) {
    const name = LAYER_NAMES[layer]
    await lessons.getByRole("link", { name }).click()
    await expect(page).toHaveURL(`/#${id}`)
    await expect(lessons.getByRole("link", { name })).toHaveAttribute("aria-current", "step")
  }

  await page.getByRole("link", { name: "Explorar no simulador" }).last().click()
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Destino")
})

test("clicar e rolar levam à mesma parada", async ({ page }) => {
  await page.goto("/")
  const stops = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  const top = () => page.evaluate(() => Math.round(window.scrollY))
  const expectStop = async (index: number) => {
    await expect(stops.nth(index)).toHaveAttribute("aria-current", "step")
    await expect(page).toHaveURL(new RegExp(`#${["inicio", ...LESSONS.map(({ id }) => id)][index]}$`))
    await expect.poll(async () => (await top()) / (page.viewportSize()?.height ?? 0)).toBe(index)
  }

  await stops.nth(1).click()
  await expectStop(1)
  await stops.nth(0).click()
  await expectStop(0)

  // One notch of the wheel is enough to move on, or back.
  await page.mouse.move(700, 100)
  await page.mouse.wheel(0, 100)
  await expectStop(1)
  await page.mouse.wheel(0, -100)
  await expectStop(0)

  await page.keyboard.press("End")
  await expectStop(LESSONS.length)
})

test("o botão Voltar do navegador sai do simulador e retoma a parada", async ({ page }) => {
  await page.goto("/")
  const link = page.getByRole("navigation", { name: "Lições" }).getByRole("link", { name: "Enlace" })
  await link.click()
  await expect(link).toHaveAttribute("aria-current", "step")
  await page.locator("#enlace").getByRole("link", { name: "Explorar no simulador" }).click()
  await expect(page).toHaveURL("/licoes/enlace")

  await page.goBack()
  await expect(page).toHaveURL("/#enlace")
  await expect(link).toHaveAttribute("aria-current", "step")
  await expect(page.locator("#enlace").getByRole("heading")).toBeInViewport()
})

test("a jornada anima mesmo com as animações do sistema desligadas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await expect(page.locator("canvas")).toBeVisible()
  // Labels follow the camera, so they stay in place while only the packet moves.
  await expect(page.locator(".node-label-plate", { hasText: "Servidor" })).toBeVisible()
  const picture = () => page.screenshot({ clip: { x: 500, y: 250, width: 600, height: 250 } })
  for (let i = 0; i < 3; i++) {
    const before = await picture()
    await expect.poll(async () => before.equals(await picture())).toBe(false)
  }
})

test("o botão Início volta ao começo da jornada", async ({ page }) => {
  await page.goto("/#rede")
  const stops = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(stops).toHaveText(["Início", ...LESSONS.map(({ layer }) => LAYER_NAMES[layer])])

  await stops.first().click()
  await expect(page).toHaveURL("/#inicio")
  await expect(stops.first()).toHaveAttribute("aria-current", "step")
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
})

test("o guia abre pelo cartão inicial e fecha pelo teclado e pelo botão", async ({ page }) => {
  await page.goto("/")
  const guide = page.getByRole("dialog", { name: "Como funciona" })
  const opener = page.getByRole("button", { name: "Como funciona" })
  await expect(guide).toBeHidden()

  await opener.click()
  await expect(guide).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(guide).toBeHidden()
  await expect(opener).toBeFocused()

  await opener.click()
  await guide.getByRole("button", { name: "Fechar guia" }).click()
  await expect(guide).toBeHidden()
})

test("o painel se oculta em todas as paradas e volta pelo mesmo botão", async ({ page }) => {
  await page.goto("/")
  const hide = page.getByRole("button", { name: "Ocultar painel" })
  const show = page.getByRole("button", { name: "Mostrar painel" })
  const explore = page.getByRole("link", { name: "Explorar no simulador" })
  await expect(explore).toHaveCount(LESSONS.length)

  await hide.first().focus()
  await page.keyboard.press("Enter")
  await expect(show.first()).toBeFocused()
  await expect(show).toHaveCount(LESSONS.length + 1)
  await expect(hide).toHaveCount(0)
  await expect(explore).toHaveCount(0)
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations).toEqual([])

  const { id, layer } = LESSONS[1]
  const name = LAYER_NAMES[layer]
  const lesson = page.getByRole("navigation", { name: "Lições" }).getByRole("link", { name })
  await lesson.click()
  await expect(lesson).toHaveAttribute("aria-current", "step")
  await expect(page.locator(`#${id}`).getByRole("button", { name: "Mostrar painel" })).toBeInViewport()

  await page.locator(`#${id}`).getByRole("button", { name: "Mostrar painel" }).click()
  await expect(page.locator(`#${id}`).getByRole("link", { name: "Explorar no simulador" })).toBeInViewport()
  await expect(hide).toHaveCount(LESSONS.length + 1)
  await expect(lesson).toHaveAttribute("aria-current", "step")
})

test("a animação do mapa para, e a escolha vale ao trocar de parada, de idioma e de visita", async ({ page }) => {
  await page.goto("/")
  const canvas = page.locator("canvas")
  await expect(canvas).toBeVisible()
  /** Whether two pictures of the map, some time apart, are the same. */
  const isStill = async () => {
    const before = await canvas.screenshot()
    await page.waitForTimeout(600)
    return before.equals(await canvas.screenshot())
  }
  await expect.poll(isStill).toBe(false)

  await page.getByRole("button", { name: "Desativar animação" }).click()
  await expect(page.getByRole("button", { name: "Ativar animação", exact: true })).toBeFocused()
  await expect.poll(isStill, { timeout: 15_000 }).toBe(true)

  const lesson = page.getByRole("navigation", { name: "Lições" }).getByRole("link", { name: LAYER_NAMES[LESSONS[2].layer] })
  await lesson.click()
  await expect(lesson).toHaveAttribute("aria-current", "step")
  await expect.poll(isStill, { timeout: 15_000 }).toBe(true)

  await page.getByRole("link", { name: "English" }).click()
  await page.getByRole("button", { name: "Turn animation on" }).click()
  await expect(page.getByRole("button", { name: "Turn animation off" })).toBeVisible()
  await expect.poll(isStill).toBe(false)
  await page.reload()
  await expect(page.getByRole("button", { name: "Turn animation off" })).toBeVisible()
})

test("a última parada termina com a assinatura do autor", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("navigation", { name: "Lições" }).getByRole("link").last().click()
  const footer = page.locator("footer")
  await expect(footer).toContainText("Feito por Douglas Liao")
  await expect(footer).toBeInViewport({ ratio: 1 })
  await expect(footer.getByRole("link")).toHaveCount(3)
})

test("cada lição leva à próxima, e a última volta à jornada", async ({ page }) => {
  await page.goto("/licoes/aplicacao")
  for (const [i, { id, layer }] of LESSONS.entries()) {
    await expect(page).toHaveURL(`/licoes/${id}`)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(LAYER_NAMES[layer])
    const next = page.getByRole("link", { name: /^Próxima lição/ })
    if (i < LESSONS.length - 1) await next.click()
    else await expect(next).toHaveCount(0)
  }
  await page.getByRole("link", { name: "Jornada" }).click()
  await expect(page).toHaveURL("/#destino")
})

test("o progresso guardado aparece na jornada", async ({ page }) => {
  const missions = LESSONS.flatMap(({ explore }) => explore?.missions ?? [])
  await page.addInitScript(
    (ids) => localStorage.setItem("redes-interativas:missoes", JSON.stringify(ids)),
    missions.slice(0, -1),
  )
  await page.goto("/")
  await expect(page.getByText("6 de 7 concluídas")).toBeVisible()
  await expect(page.getByRole("link", { name: "Aplicação (concluída)" })).toBeVisible()
})

test("um link compartilhado mostra o título da página e a imagem do site", async ({ page, request }) => {
  await page.goto("/licoes/rede")
  const property = (name: string) => page.locator(`meta[property="${name}"]`)
  await expect(property("og:title")).toHaveAttribute("content", /^Rede: /)
  await expect(property("og:url")).toHaveAttribute("content", /^https?:\/\/.+\/licoes\/rede$/)
  await expect(property("og:image:alt")).toHaveAttribute("content", /Redes Interativas/)

  // The tag carries the public address, which may differ from the one under test.
  const image = new URL((await property("og:image").getAttribute("content")) ?? "")
  const response = await request.get(image.pathname + image.search)
  expect(response.headers()["content-type"]).toBe("image/png")
})

// A missing page and a missing WebGL both log errors by nature, so these skip the console check.
plainTest("um endereço inexistente responde 404 e oferece a volta", async ({ page }) => {
  const response = await page.goto("/nada")
  expect(response?.status()).toBe(404)
  await page.getByRole("link", { name: "Voltar à jornada" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("O que acontece depois do clique")
})

plainTest("sem WebGL, o texto e as missões continuam disponíveis", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...rest])
    } as typeof original
  })
  await page.goto("/licoes/enlace")
  await expect(page.getByText("A cena 3D não abriu.")).toBeVisible()
  await page.getByRole("button", { name: "Enviar quadro" }).click()
  await expect(page.getByRole("region", { name: "Tabela do switch" })).toContainText("Destino desconhecido")
  await page.getByRole("tab", { name: "Protocolo" }).click()
  await expect(page.getByRole("heading", { name: "O quadro Ethernet" })).toBeVisible()
})

// Browsers do this when the driver restarts, the computer wakes up or too many tabs have 3D. The canvas would turn white.
for (const path of ["/voz", "/licoes/rede"]) {
  plainTest(`${path} volta a desenhar a cena quando o navegador perde os gráficos`, async ({ page }) => {
    await page.goto(path)
    const canvas = page.locator("canvas")
    const isLost = () =>
      canvas.evaluate((element: HTMLCanvasElement) => element.getContext("webgl2")?.isContextLost() ?? true)
    await expect(page.getByText(path === "/voz" ? "Beto" : "G: 9", { exact: true })).toBeVisible()
    await expect.poll(isLost).toBe(false)

    for (const restores of [true, false]) {
      await canvas.evaluate((element: HTMLCanvasElement, comesBack) => {
        element.dataset.old = "true"
        const control = element.getContext("webgl2")?.getExtension("WEBGL_lose_context")
        control?.loseContext()
        if (comesBack) setTimeout(() => control?.restoreContext(), 300)
      }, restores)
      await expect(canvas).toHaveCSS("visibility", "hidden")
      await expect(canvas).toHaveCSS("visibility", "visible")
      expect(await isLost()).toBe(false)
      // The same canvas if the browser gave the graphics back, a new one if it did not.
      await expect(page.locator("canvas[data-old]")).toHaveCount(restores ? 1 : 0)
    }
  })
}
