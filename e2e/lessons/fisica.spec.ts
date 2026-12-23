import { button, expectMissions, test } from "../fixtures"

test("Física: as três missões podem ser cumpridas", async ({ page }) => {
  // The lab then starts paused and only transmits on request, so its fixed noise gives the same bits every time.
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/licoes/fisica")
  const length = page.getByRole("slider").nth(0)
  const noise = page.getByRole("slider").nth(1)
  const sendThree = async () => {
    for (let i = 0; i < 3; i++) await button(page, "Enviar").click()
  }

  await length.fill("200")
  await sendThree()
  await expectMissions(page, 1)

  await button(page, "Pôr repetidor").click()
  await sendThree()
  await expectMissions(page, 2)

  await button(page, "Tirar repetidor").click()
  await page.getByRole("combobox").selectOption("pam4")
  await length.fill("50")
  await noise.fill("4")
  await sendThree()
  await expectMissions(page, 3)
})
