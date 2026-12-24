import { describe, expect, it } from "vitest"

import { SAE_PRIME, SHARED_PASSWORD, TRAFFIC, type ProtectionId } from "@/constants/wifi"
import { createRandom } from "@/engines/random"
import en from "@/messages/en/wifi-privacy.json"
import pt from "@/messages/pt-BR/wifi-privacy.json"

import { commit, passwordElement } from "./sae"
import { readRecording, record, visitTwin, type TwinSettings } from "./wiretap"

const sent = TRAFFIC.map((id) => pt.lab.traffic[id])
const closed = TRAFFIC.map(() => null)

describe("SAE", () => {
  const exchange = (a: string, b: string, seed: number) => {
    const random = createRandom(seed)
    const [laptop, router] = [commit(a, random), commit(b, random)]
    return { laptop: laptop.finish(router.sent), router: router.finish(laptop.sent), sent: laptop.sent }
  }

  it("gives both sides the same key, only if the password is the same", () => {
    const same = exchange("a", "a", 1)
    expect(same.laptop).toEqual(same.router)
    const different = exchange("a", "b", 1)
    expect(different.laptop).not.toEqual(different.router)
  })

  it("changes the key on every visit, even with the same password", () => {
    expect(exchange("a", "a", 1).laptop).not.toEqual(exchange("a", "a", 2).laptop)
  })

  it("never sends the number of the password", () => {
    const { sent: numbers } = exchange("a", "a", 1)
    expect([numbers.scalar, numbers.element]).not.toContain(passwordElement("a"))
    expect(numbers.element < BigInt(SAE_PRIME)).toBe(true)
  })
})

describe("recording", () => {
  const listen = (protection: ProtectionId, heard: boolean, password: string | null) =>
    readRecording(record(protection, SHARED_PASSWORD, heard, sent, createRandom(4)), password)

  it("is an open book in a network without a password", () => {
    expect(listen("open", false, null)).toEqual(sent)
  })

  it("stays closed without the password", () => {
    expect(listen("wpa2", true, null)).toEqual(closed)
    expect(listen("wpa2", true, "sol12345")).toEqual(closed)
    expect(listen("wpa3", true, null)).toEqual(closed)
  })

  it("opens in WPA2 once the password is known, if the joining was heard", () => {
    expect(listen("wpa2", true, SHARED_PASSWORD)).toEqual(sent)
    expect(listen("wpa2", false, SHARED_PASSWORD)).toEqual(closed)
  })

  it("stays closed in WPA3 even then", () => {
    expect(listen("wpa3", true, SHARED_PASSWORD)).toEqual(closed)
  })

  it.each([pt.lab, en.lab])("never carries what HTTPS hides, but does carry the rest", ({ traffic, secrets }) => {
    const texts = TRAFFIC.map((id) => traffic[id])
    const heard = readRecording(record("open", SHARED_PASSWORD, true, texts, createRandom(4)), null).join()
    expect(heard).toContain(secrets.http)
    expect(heard).not.toContain(secrets.https)
  })
})

describe("false network", () => {
  const visit = (change: Partial<TwinSettings>) =>
    visitTwin({ protection: "wpa2", knows: true, site: "https", impersonates: true, ...change }, SHARED_PASSWORD, createRandom(4))

  it("is refused if Eva does not know the password, unless there is none", () => {
    expect(visit({ knows: false })).toBe("refused")
    expect(visit({ protection: "wpa3", knows: false })).toBe("refused")
    expect(visit({ protection: "open", knows: false })).toBe("warned")
  })

  it("fools the notebook with the password, also in WPA3", () => {
    expect(visit({ protection: "wpa3" })).toBe("warned")
  })

  it("reads what has no HTTPS, and only the name of what has it", () => {
    expect(visit({ site: "http", impersonates: false })).toBe("read")
    expect(visit({ impersonates: false })).toBe("name-only")
  })
})
