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
  const verdict = region(page, "Inspeção").getByRole("heading").first()
  const open = async (layers: number) => {
    for (let i = 0; i < layers; i++) await button(page, "Tudo confere, abrir").click()
  }

  await open(4)
  await expect(verdict).toHaveText("Pedido entregue")
  await expectMissions(page, 1)

  for (const [layers, field] of DEFECTS) {
    await button(page, "Próximo pacote").click()
    await open(layers)
    await button(page, `Recusar por ${field}`).click()
    await expect(verdict).toContainText(`Isso mesmo: o problema estava em ${field}`)
  }
  await expectMissions(page, 3)
})
