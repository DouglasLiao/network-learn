import { button, expect, expectMissions, region, test } from "../fixtures"

/** Defects in the order the desk presents them, and how many layers are opened before each one. */
const DEFECTS = [
  [0, "FCS"],
  [2, "Porta de destino"],
  [3, "Caminho"],
  [0, "MAC de destino"],
  [1, "Checksum"],
] as const

test("Destino: as três missões podem ser cumpridas", async ({ page }) => {
  await page.goto("/licoes/destino")
  for (let i = 0; i < 4; i++) await button(page, "Tudo confere, abrir").click()
  await expect(region(page, "Inspeção").getByRole("heading").first()).toHaveText("Pedido entregue")
  await expectMissions(page, 1)

  await button(page, "Linha do tempo").click()
  const steps = region(page, "Etapas")
  const choose = (name: string) => steps.getByRole("button", { name: new RegExp(`^${name}`) }).click()
  await choose("HTTP")
  await expect(steps).toContainText("HTTP ainda não")
  for (const name of ["DHCP", "ARP", "DNS", "TCP", "TLS", "HTTP"]) await choose(name)
  await expectMissions(page, 2)
  await expect(region(page, "Tempos")).toContainText("502")

  await page.getByRole("checkbox", { name: "IP na memória" }).check()
  await page.getByRole("slider").fill("50")
  await expect(region(page, "Tempos")).toContainText("pulada")
  await expectMissions(page, 3)
})

test("Destino: cada defeito é reconhecido na camada certa", async ({ page }) => {
  await page.goto("/licoes/destino")
  const verdict = region(page, "Inspeção").getByRole("heading").first()
  const open = async (layers: number) => {
    for (let i = 0; i < layers; i++) await button(page, "Tudo confere, abrir").click()
  }
  await open(4)
  for (const [layers, field] of DEFECTS) {
    await button(page, "Próximo pacote").click()
    await open(layers)
    await button(page, `Recusar por ${field}`).click()
    await expect(verdict).toContainText(`Isso mesmo: o problema estava em ${field}`)
  }
})
