import { button, expect, expectMissions, test } from "../fixtures"

test("um controle só aceita mudanças quando a simulação já responde", async ({ page }) => {
  await page.route("**/*.js*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await route.continue()
  })
  await page.goto("/licoes/rede", { waitUntil: "commit" })
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await page.getByRole("combobox").selectOption({ label: "A–B" })
  await expect(button(page, "Derrubar A–B")).toBeVisible()
})

test("Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/rede")
  const choose = (link: string) => page.getByRole("combobox").selectOption({ label: link })
  await expect(page.getByText("Rota: A → B → D → E → G, custo 9")).toBeAttached()

  await choose("D–E")
  await page.getByRole("slider").fill("9")
  await expect(page.getByText("Rota: A → B → D → F → G, custo 10")).toBeAttached()
  await expectMissions(page, 1)

  await choose("D–F")
  await button(page, "Derrubar D–F").click()
  await expectMissions(page, 2)

  await button(page, "Reiniciar").click()
  for (const link of ["E–G", "F–G"]) {
    await choose(link)
    await button(page, `Derrubar ${link}`).click()
  }
  await expect(page.getByText("Sem rota: o roteador A descarta os pacotes")).toBeAttached()
  await expectMissions(page, 3)
})
