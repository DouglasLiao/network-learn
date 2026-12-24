import { expect, it } from "vitest"

import { localeOf, localizedPath } from "./addresses"

it("só o inglês leva prefixo no endereço", () => {
  expect(localizedPath("pt-BR", "/")).toBe("/")
  expect(localizedPath("pt-BR", "/licoes/rede")).toBe("/licoes/rede")
  expect(localizedPath("en", "/")).toBe("/en")
  expect(localizedPath("en", "/#rede")).toBe("/en#rede")
  expect(localizedPath("en", "/ping#ping-rede")).toBe("/en/ping#ping-rede")
})

it("o endereço diz o idioma, mesmo sem página", () => {
  expect(localeOf("/")).toBe("pt-BR")
  expect(localeOf("/en")).toBe("en")
  expect(localeOf("/en/nada")).toBe("en")
  expect(localeOf("/entrada")).toBe("pt-BR")
})
