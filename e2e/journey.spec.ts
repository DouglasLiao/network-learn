import { test as plainTest } from "@playwright/test"

import { LESSONS } from "@/content/lessons"

import { expect, test } from "./fixtures"

test("a rolagem marca a lição atual e o botão abre o simulador dela", async ({ page }) => {
  await page.goto("/")
  const lessons = page.getByRole("navigation", { name: "Lições" })
  await expect(page.getByRole("link", { name: "Explorar no simulador" })).toHaveCount(LESSONS.length)

  for (const { id, name } of LESSONS) {
    await lessons.getByRole("link", { name }).click()
    await expect(page).toHaveURL(`/#${id}`)
    await expect(lessons.getByRole("link", { name })).toHaveAttribute("aria-current", "step")
  }

  await page.getByRole("link", { name: "Explorar no simulador" }).last().click()
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Destino")
})

test("o botão Início volta ao começo da jornada", async ({ page }) => {
  await page.goto("/#rede")
  const stops = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(stops).toHaveText(["Início", ...LESSONS.map(({ name }) => name)])

  await stops.first().click()
  await expect(page).toHaveURL("/#inicio")
  await expect(stops.first()).toHaveAttribute("aria-current", "step")
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
})

test("o guia abre pelos dois botões e fecha pelo teclado e pelo botão", async ({ page }) => {
  await page.goto("/")
  const guide = page.getByRole("dialog", { name: "Como funciona" })
  const openers = page.getByRole("button", { name: "Como funciona" })
  await expect(openers).toHaveCount(2)
  await expect(guide).toBeHidden()

  await openers.first().click()
  await expect(guide).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(guide).toBeHidden()
  await expect(openers.first()).toBeFocused()

  await openers.last().click()
  await guide.getByRole("button", { name: "Fechar guia" }).click()
  await expect(guide).toBeHidden()
})

test("cada lição leva à próxima, e a última volta à jornada", async ({ page }) => {
  await page.goto("/licoes/aplicacao")
  for (const [i, { id, name }] of LESSONS.entries()) {
    await expect(page).toHaveURL(`/licoes/${id}`)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name)
    const next = page.getByRole("link", { name: /^Próxima lição/ })
    if (i < LESSONS.length - 1) await next.click()
    else await expect(next).toHaveCount(0)
  }
  await page.getByRole("link", { name: "Jornada" }).click()
  await expect(page).toHaveURL("/#destino")
})

test("o progresso guardado aparece na jornada", async ({ page }) => {
  const missions = LESSONS.flatMap(({ explore }) => explore?.missions ?? []).map(({ id }) => id)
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
  await page.getByRole("button", { name: "Enviar quadro" }).click()
  await expect(page.getByRole("region", { name: "Tabela do switch" })).toContainText("Destino desconhecido")
  await page.getByRole("tab", { name: "Protocolo" }).click()
  await expect(page.getByRole("heading", { name: "O quadro Ethernet" })).toBeVisible()
})
