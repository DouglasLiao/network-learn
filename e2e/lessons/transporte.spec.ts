import { button, expect, expectMissions, region, test } from "../fixtures"

test("Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/transporte")
  await page.getByRole("combobox", { name: "Velocidade" }).selectOption("2")
  const window = page.getByRole("img", { name: /^Janela de congestionamento/ })

  // A fast retransmission needs enough segments in flight after the lost one.
  await expect(window).toHaveAccessibleName(/em (8|9|1\d)(,\d)? segmentos/)
  await button(page, "Perder um segmento").click()
  await expectMissions(page, 1)

  await button(page, "Derrubar a rede").click()
  await expectMissions(page, 2)

  await page.getByRole("slider", { name: "Janela do destinatário" }).fill("2")
  await expect(region(page, "Estado da conexão")).toContainText("quem limita o envio é o destinatário")
  await button(page, "Perder um segmento").click()
  await expectMissions(page, 3)
})
