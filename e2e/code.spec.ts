import { readFileSync } from "node:fs"

import { button, expect, test } from "./fixtures"

const FILE = "envio_com_perda.py"

test("todo exemplo abre numa janela, com as linhas numeradas", async ({ page }) => {
  await page.goto("/licoes/seguranca")
  await page.getByRole("tab", { name: "Exemplo" }).click()
  const openers = page.getByRole("button", { name: /^Expandir código/ })
  await expect(openers).toHaveCount(4)
  for (const opener of await openers.all()) {
    await opener.click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeInViewport({ ratio: 1 })
    await expect(dialog.locator(".code-line").first()).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  }
})

test("o botão copia o código sem os números das linhas", async ({ page }) => {
  // The test server has no HTTPS, so the browser offers no clipboard.
  await page.addInitScript(() => {
    const copied: string[] = []
    Object.assign(window, { copied })
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text: string) => void copied.push(text) } })
  })
  await page.goto("/licoes/transporte")
  await page.getByRole("tab", { name: "Exemplo" }).click()
  await button(page, `Expandir código de ${FILE}`).click()
  await button(page, "Copiar").click()
  await expect(button(page, "Copiado")).toBeVisible()
  const source = readFileSync(`src/content/transport/examples/pt-BR/${FILE}`, "utf8").replaceAll("\r\n", "\n").trimEnd()
  expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied)).toEqual([source])

  await button(page, "Fechar código").click()
  await expect(page.getByRole("dialog")).toBeHidden()
})

test("sem permissão para copiar, a janela diz o que fazer", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }))
  await page.goto("/licoes/transporte")
  await page.getByRole("tab", { name: "Exemplo" }).click()
  await button(page, `Expandir código de ${FILE}`).click()
  await button(page, "Copiar").click()
  await expect(page.getByRole("status").filter({ hasText: "copie à mão" })).toBeVisible()
  // A click outside also closes it.
  await page.mouse.click(2, 2)
  await expect(page.getByRole("dialog")).toBeHidden()
})
