import { expect, test as base, type Page } from "@playwright/test"

import texts from "@/messages/pt-BR/common.json"
import stops from "@/messages/pt-BR/stops.json"

/** What the page shows for each id. The tests read the site in Portuguese, except those about the languages. */
export const LAYER_NAMES = texts.layers
export const JOURNEY_NAMES = texts.journeys
export const STOP_TEXTS = stops

/** Every test also fails on an uncaught exception, on an error in the console or on a warning from three.js. */
export const test = base.extend<{ cleanConsole: void }>({
  cleanConsole: [
    async ({ page }, runTest) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(String(error)))
      page.on("console", (message) => {
        const text = message.text()
        const fromThree = message.type() === "warning" && text.startsWith("THREE.")
        if (message.type() === "error" || fromThree) errors.push(text)
      })
      await runTest()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })

export const region = (page: Page, name: string) => page.getByRole("region", { name, exact: true })

/** The simulations run in real time, so a mission may take a while to be recognized. */
export const expectMissions = (page: Page, done: number) =>
  expect(page.getByRole("heading", { name: /^Missões: / })).toHaveText(`Missões: ${done} de 3`, { timeout: 45_000 })
