import type { Page } from "@playwright/test"

import { button, expect, expectMissions, region, test } from "../fixtures"

async function visit(page: Page, host: string, path: string, status: string) {
  await page.getByRole("combobox").nth(0).selectOption(host)
  await page.getByRole("combobox").nth(1).selectOption(path)
  await button(page, "Abrir página").click()
  await button(page, "Ir para o fim").click()
  await expect(region(page, "Mensagem")).toContainText(`Visita concluída com a resposta ${status}`)
}

test("Aplicação: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/aplicacao")
  await visit(page, "www.example.com", "/", "200")
  await expectMissions(page, 0)

  await visit(page, "blog.example.com", "/", "200")
  await expectMissions(page, 1)

  await visit(page, "www.example.com", "/", "304")
  await expectMissions(page, 2)

  await button(page, "Passar 5 min").click()
  await visit(page, "www.example.com", "/foto.jpg", "200")
  await expectMissions(page, 3)

  await visit(page, "www.example.org", "/sumiu", "404")
})
