import { button, expect, expectMissions, region, test } from "../fixtures"

test("Física: as três missões podem ser cumpridas", async ({ page }) => {
  // The lab then starts paused and only transmits on request, so its fixed noise gives the same bits every time.
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/licoes/fisica")
  const slider = (name: RegExp) => page.getByRole("slider", { name })
  const send = async (times: number) => {
    for (let i = 0; i < times; i++) await button(page, "Enviar").click()
  }

  await button(page, "Amostragem").click()
  const scope = region(page, "Osciloscópio")
  await slider(/^Amostras/).fill("4")
  await expect(scope).toContainText("Sinal errado")
  await expect(scope).toContainText("Uma onda de 1 kHz")
  await slider(/^Amostras/).fill("7")
  await expect(scope).toContainText("Sinal recuperado")
  await expectMissions(page, 1)

  await button(page, "Cabo").click()
  await slider(/^Distância/).fill("200")
  await send(3)
  await expectMissions(page, 2)

  await slider(/^Distância/).fill("140")
  await send(20)
  await page.getByRole("combobox", { name: /^Código/ }).selectOption("manchester")
  await send(20)
  await expectMissions(page, 3)
})

test("Física: a modulação mais densa erra mais no mesmo canal", async ({ page }) => {
  await page.goto("/licoes/fisica")
  await button(page, "Modulação").click()
  const measures = region(page, "Medidas")
  await page.getByRole("slider", { name: /^Sinal\/ruído/ }).fill("15")
  await expect(measures).toContainText("0%")
  await page.getByRole("combobox", { name: /^Modulação/ }).selectOption("qam64")
  await expect(measures).toContainText("120,0")
  await expect(measures).toContainText("A taxa passou do limite")
})
