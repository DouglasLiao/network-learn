import { button, expect, expectMissions, region, test } from "../fixtures"

test("Transporte: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/transporte")
  await page.getByRole("combobox", { name: "Velocidade" }).selectOption("2")

  for (const step of ["Enviar SYN", "Responder SYN-ACK", "Confirmar com ACK"]) {
    // The next message waits for the previous one to arrive.
    await expect(button(page, step)).toHaveAttribute("aria-disabled", "false")
    await button(page, step).click()
  }
  await expectMissions(page, 1)

  // A fast retransmission needs enough segments in flight after the lost one.
  const window = page.getByRole("img", { name: /^Janela de congestionamento/ })
  await expect(window).toHaveAccessibleName(/em (8|9|1\d)(,\d)? segmentos/)
  await button(page, "Perder um segmento").click()
  await expectMissions(page, 2)

  await button(page, "Derrubar a rede").click()
  const state = region(page, "Estado da conexão")
  await expect(state).toContainText("Rede fora do ar")
  await expectMissions(page, 3)
  await button(page, "Religar a rede").click()
  await expect(button(page, "Derrubar a rede")).toBeVisible()
  await expect(state).not.toContainText("Rede fora do ar")
})

test("Transporte: um arquivo pequeno vai até o encerramento", async ({ page }) => {
  await page.goto("/licoes/transporte")
  await page.getByRole("combobox", { name: "Velocidade" }).selectOption("2")
  await page.getByRole("combobox", { name: "Arquivo" }).selectOption("30 kB")
  await button(page, "Abrir e enviar").click()

  const state = region(page, "Estado da conexão")
  await expect(state).toContainText("Arquivo entregue", { timeout: 45_000 })
  await expect(state).toContainText("21 segmentos em")
  await expect(state).toContainText("com 0 reenvios")

  await button(page, "Reiniciar").click()
  await expect(button(page, "Enviar SYN")).toBeVisible()
})
