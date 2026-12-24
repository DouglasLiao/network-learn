import { test as plainTest } from "@playwright/test"

import { JOURNEYS } from "@/content/journeys"

import { button, expect, region, test } from "./fixtures"

const LESSON_PATHS = JOURNEYS.flatMap(({ stops }) => stops.flatMap(({ explore }) => explore?.href ?? []))

test("o seletor da jornada troca o idioma e mantém a parada", async ({ page }) => {
  await page.goto("/ping#ping-rede")
  const stops = page.getByRole("navigation", { name: "Lições" }).getByRole("link")
  await expect(stops.nth(2)).toHaveAttribute("aria-current", "step")
  const portuguese = page.getByRole("navigation", { name: "Idioma" })
  await expect(portuguese.getByRole("link", { name: "Português" })).toHaveAttribute("aria-current", "page")

  await portuguese.getByRole("link", { name: "English" }).click()
  await expect(page).toHaveURL("/en/ping#ping-rede")
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  const lessons = page.getByRole("navigation", { name: "Lessons" }).getByRole("link")
  await expect(lessons.nth(2)).toHaveText("Network")
  await expect(lessons.nth(2)).toHaveAttribute("aria-current", "step")

  await page.getByRole("navigation", { name: "Language" }).getByRole("link", { name: "Português" }).click()
  await expect(page).toHaveURL("/ping#ping-rede")
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR")
})

test("em inglês, a navegação continua em inglês", async ({ page }) => {
  await page.goto("/en")
  await page.getByRole("navigation", { name: "Journeys" }).getByRole("link", { name: "Voice" }).click()
  await expect(page).toHaveURL("/en/voz")
  await page.goto("/en#rede")
  await page.locator("#rede").getByRole("link", { name: "Explore in the simulator" }).click()
  await expect(page).toHaveURL("/en/licoes/rede")
  await expect(page).toHaveTitle("Network: routing simulator | Interactive Networks")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Network")
  await expect(page.getByRole("combobox", { name: "Speed" })).toContainText("0.25×")

  await page.getByRole("button", { name: "Other journeys" }).click()
  await page.getByRole("link", { name: "See it in ping" }).click()
  await expect(page).toHaveURL("/en/ping/rede")
  await page.getByRole("navigation", { name: "Language" }).getByRole("link", { name: "Português" }).click()
  await expect(page).toHaveURL("/ping/rede")
  await expect(page.getByRole("combobox", { name: "Velocidade" })).toContainText("0,25×")
})

/** Words and letters that only Portuguese has. Names of the author and of the language stay as they are. */
const PORTUGUESE = /[ãõçáéíóúâêôà]|(?<![\p{L}-])(de|da|dos|das|em|um|uma|para|que|os|sem|por|pela|pelo|foi|ainda|quando|rede|porta|quadro|pacote)(?![\p{L}-])/giu

for (const { explore } of JOURNEYS.flatMap(({ stops }) => stops)) {
  if (!explore) continue
  test(`em inglês, ${explore.href} não mostra texto em português`, async ({ page }) => {
    await page.goto(`/en${explore.href}`)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    const leftovers = async () => {
      const shown = await page.evaluate(() => {
        const labels = [...document.querySelectorAll("main [aria-label], main [title], main [placeholder]")].flatMap(
          (element) => ["aria-label", "title", "placeholder"].map((name) => element.getAttribute(name) ?? ""),
        )
        const main = document.querySelector("main")?.innerText ?? ""
        const options = [...document.querySelectorAll("main option")].map(({ textContent }) => textContent ?? "")
        return [main, ...options, ...labels].join("\n").split("\n")
      })
      return shown.filter((line) => line.replaceAll(/café/gi, "").match(PORTUGUESE) && !line.includes("Português"))
    }
    const tabs = page.getByRole("tab")
    for (const tab of await tabs.all()) {
      await tab.click()
      expect(await leftovers()).toEqual([])
    }
    const modes = page.locator("button.mode-button")
    for (const mode of await modes.all()) {
      await mode.click()
      // Long enough for the first messages of the simulation to be described.
      for (let i = 0; i < 4; i++) {
        await page.waitForTimeout(700)
        expect(await leftovers()).toEqual([])
      }
    }
  })
}

test("em inglês, o simulador responde em inglês e a missão conta", async ({ page }) => {
  await page.goto("/en/licoes/destino")
  for (let i = 0; i < 4; i++) await button(page, "It all matches, open").click()
  await expect(region(page, "Inspection").getByRole("heading").first()).toHaveText("Request delivered")
  await expect(page.getByRole("heading", { name: "Missions: 1 of 3" })).toBeVisible()
  await button(page, "Next packet").click()
  await button(page, "Refuse because of FCS").click()
  await expect(region(page, "Inspection")).toContainText("the problem was in FCS, in the Link layer")
})

test("toda página existe nos dois idiomas e aponta para a outra", async ({ request }) => {
  for (const path of [...JOURNEYS.map(({ href }) => href), ...LESSON_PATHS]) {
    const english = `/en${path === "/" ? "" : path}`
    for (const [address, lang] of [[path, "pt-BR"], [english, "en"]]) {
      const response = await request.get(address, { maxRedirects: 0 })
      expect(response.status(), address).toBe(200)
      const html = await response.text()
      expect(html, address).toContain(`<html lang="${lang}"`)
      const links = [...html.matchAll(/<link rel="(canonical|alternate)"[^>]*>/g)].map(([tag, rel]) => ({
        rel,
        lang: /hrefLang="([^"]+)"/i.exec(tag)?.[1],
        path: new URL(/href="([^"]+)"/.exec(tag)?.[1] ?? "").pathname,
      }))
      expect(links, address).toEqual([
        { rel: "canonical", lang: undefined, path: address },
        { rel: "alternate", lang: "pt-BR", path },
        { rel: "alternate", lang: "en", path: english },
        { rel: "alternate", lang: "x-default", path },
      ])
    }
  }
})

test("o endereço com o prefixo do português leva ao endereço curto", async ({ page }) => {
  for (const path of ["/", "/ping", "/licoes/rede"]) {
    await page.goto(`/pt-BR${path === "/" ? "" : path}`)
    await expect(page).toHaveURL(path)
  }
})

// A missing page logs an error by nature, so this one skips the console check.
plainTest("a página 404 fala o idioma do endereço", async ({ page }) => {
  const response = await page.goto("/en/nothing-here")
  expect(response?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This address leads nowhere")
  await expect(page).toHaveTitle("Page not found")
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await page.getByRole("link", { name: "Back to the journey" }).click()
  await expect(page).toHaveURL("/en")
})
