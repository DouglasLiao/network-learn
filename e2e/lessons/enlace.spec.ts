import { button, expect, expectMissions, region, test } from "../fixtures"

test("Enlace: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/enlace")
  const table = region(page, "Tabela do switch")
  const send = async (from: string) => {
    await page.getByRole("combobox", { name: /^De/ }).selectOption(from)
    await expect(button(page, "Enviar quadro")).toHaveAttribute("aria-disabled", "false")
    await button(page, "Enviar quadro").click()
  }

  await send("A")
  await expect(table).toContainText("Destino desconhecido")
  for (const from of ["B", "C", "D"]) await send(from)
  await expect(table).toContainText("Saiu por uma só porta")
  await expectMissions(page, 1)

  await page.getByRole("button", { name: /^Bit 5,/ }).click()
  await send("A")
  await expect(table).toContainText("Quadro descartado")
  await expectMissions(page, 2)

  await button(page, "Cabo compartilhado").click()
  await button(page, "Forçar colisão").click()
  await expect(region(page, "Colisões")).toContainText("de 0 a 1", { timeout: 20_000 })
  await expectMissions(page, 3)
})
