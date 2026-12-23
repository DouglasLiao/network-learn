import { button, expect, expectMissions, region, test } from "../fixtures"

test("Enlace: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/enlace")
  const table = region(page, "Tabela do switch")
  const send = () => button(page, "Enviar quadro").click()
  const flip = (bit: number) => page.getByRole("button", { name: new RegExp(`^Bit ${bit},`) }).click()

  await send()
  await expect(table).toContainText("Destino desconhecido")

  await page.getByRole("combobox").first().selectOption("C")
  await send()
  await expect(table).toContainText("Saiu por uma só porta")
  await expectMissions(page, 1)

  await flip(5)
  await send()
  await expect(table).toContainText("Quadro descartado")
  await expectMissions(page, 2)

  // The error follows the generator, 10011, so the remainder stays zero.
  await button(page, "Desfazer trocas").click()
  for (const bit of [3, 6, 7]) await flip(bit)
  await send()
  await expectMissions(page, 3)
})
