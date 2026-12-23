import { button, expect, expectMissions, region, test } from "../fixtures"

test("Segurança: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/seguranca")
  const rules = region(page, "Regras do firewall")
  const addRule = async (...choices: string[]) => {
    for (const [i, choice] of choices.entries()) await page.getByRole("combobox").nth(i).selectOption(choice)
    await button(page, "Acrescentar regra").click()
  }

  await addRule("deny", "any", "server", "22")
  await expect(rules).toContainText("Nunca é usada: a regra 1 decide antes")
  await expectMissions(page, 1)

  await button(page, "Apagar regra 2").click()
  await button(page, "Apagar regra 1").click()
  await expect(page.getByText("senha=girassol")).toBeVisible()
  await page.getByRole("checkbox", { name: "Site com HTTPS" }).check()
  await expect(page.getByText("senha=girassol")).toBeHidden()

  await addRule("allow", "any", "server", "443")
  await addRule("allow", "admin", "server", "22")
  await addRule("allow", "company", "any", "443")
  await page.getByRole("checkbox", { name: "Firewall lembra conexões" }).check()
  await expectMissions(page, 3)
})
