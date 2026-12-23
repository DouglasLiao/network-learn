import { button, expect, expectMissions, region, test } from "../fixtures"

test("um controle só aceita mudanças quando a simulação já responde", async ({ page }) => {
  await page.route("**/*.js*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await route.continue()
  })
  await page.goto("/licoes/rede", { waitUntil: "commit" })
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await page.getByRole("combobox", { name: "Enlace" }).selectOption({ label: "A–B" })
  await expect(button(page, "Derrubar A–B")).toBeVisible()
})

test("Rede: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/rede")
  const choose = (link: string) => page.getByRole("combobox", { name: "Enlace" }).selectOption({ label: link })
  await expect(page.getByText("Rota: A → B → D → E → G, custo 9")).toBeAttached()

  await choose("D–E")
  await page.getByRole("slider").fill("9")
  await expect(page.getByText("Rota: A → B → D → F → G, custo 10")).toBeAttached()
  await expectMissions(page, 1)

  await button(page, "Reiniciar").click()
  await button(page, "Vetor de distâncias").click()
  await expect(page.getByText("Convergiu em 3 rodadas")).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText("Rota: A → B → D → E → G, custo 9")).toBeAttached()
  await expectMissions(page, 2)

  for (const link of ["E–G", "F–G"]) {
    await choose(link)
    await button(page, `Derrubar ${link}`).click()
  }
  await expect(page.getByText(/^Laço: /)).toBeAttached()
  await expectMissions(page, 3)
})

test("Rede: o traceroute mostra cada roteador até outro destino", async ({ page }) => {
  await page.goto("/licoes/rede")
  await page.getByRole("combobox", { name: "Destino" }).selectOption("F")
  await expect(page.getByText("Rota: A → B → D → F, custo 6")).toBeAttached()
  await button(page, "Traceroute").click()

  const trace = region(page, "Traceroute")
  await expect(trace).toContainText("servidor", { timeout: 45_000 })
  for (const hop of ["TTL 1: A", "TTL 2: B", "TTL 3: D", "TTL 4: F"]) await expect(trace).toContainText(hop)
  await button(page, "Voltar às tabelas").click()
  await expect(region(page, "Tabelas de repasse")).toBeVisible()
})

test("Rede: um pacote anda um roteador por clique, mesmo em pausa", async ({ page }) => {
  await page.goto("/licoes/rede")
  const step = button(page, "Avançar pacote")
  await step.click()
  await expect(button(page, "Continuar")).toBeVisible()
  // Enough for a packet to cross the whole route, whatever was already on the way.
  for (let i = 0; i < 40; i++) await step.click()
  await expect(region(page, "Tabelas de repasse")).toContainText("Um pacote chegou ao servidor.")
})
