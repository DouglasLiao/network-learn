import { describe, expect, it } from "vitest"

import { COMMON_PASSWORDS, DEVICE_IDS, JOIN_STEPS } from "@/constants/wifi"
import { createRandom } from "@/engines/random"
import en from "@/messages/en/wifi-join.json"
import pt from "@/messages/pt-BR/wifi-join.json"

import { BROADCAST, connect, disconnect, freeAddresses, isSelfAssigned, START, wait } from "./dhcp"
import { explains, joinNetwork, networkKey } from "./join"
import { createHmac, pbkdf2, sha1 } from "./sha1"

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
const bytes = (text: string) => new TextEncoder().encode(text)

describe("hashes", () => {
  it("match the published vectors", () => {
    expect(hex(sha1(bytes("abc")))).toBe("a9993e364706816aba3e25717850c26c9cd0d89d")
    expect(hex(sha1(bytes("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")))).toBe(
      "84983e441c3bd26ebaae4aa1f95129e5e54670f1",
    )
    expect(hex(createHmac(bytes("Jefe"))(bytes("what do ya want for nothing?")))).toBe(
      "effcdf6ae5eb2fa2d27416d5f184df9c259a7c79",
    )
    // Test vector of the 802.11 standard.
    expect(hex(pbkdf2(bytes("password"), bytes("IEEE"), 4096, 32))).toBe(
      "f42c6fc52df0ebef9ebb4b90b38a5f902e83fe1b135a70e23aed762e9710a12e",
    )
  })
})

describe("joining", () => {
  const { weak } = pt.lab.passwords
  const join = (typed: string, actual: string) => joinNetwork(typed, actual, createRandom(3))

  it("goes through all the messages with the right password", () => {
    const { joined, steps } = join(weak, weak)
    expect(joined).toBe(true)
    expect(steps).toHaveLength(JOIN_STEPS.length)
  })

  it("stops at the second message of the key with a wrong one", () => {
    const { joined, steps } = join("sol12346", weak)
    expect(joined).toBe(false)
    expect(steps.at(-1)).toBe("key-2")
  })

  it.each([pt.lab, en.lab])("only gives away passwords that are easy to guess: $ssid", ({ ssid, passwords }) => {
    const guess = (password: string) => {
      const { capture } = joinNetwork(password, password, createRandom(3), ssid)
      return COMMON_PASSWORDS.filter((candidate) => explains(candidate, capture))
    }
    expect(guess(passwords.weak)).toEqual([passwords.weak])
    expect(guess(passwords.strong)).toEqual([])
  })

  it("makes another key for a network with another name", () => {
    expect(hex(networkKey(weak, pt.lab.ssid))).toMatch(/^3d5d924773ae/)
    expect(hex(networkKey(weak, en.lab.ssid))).not.toBe(hex(networkKey(weak, pt.lab.ssid)))
  })

  it("changes the session key every time, but not the key of the network", () => {
    const random = createRandom(3)
    const [first, second] = [joinNetwork(weak, weak, random), joinNetwork(weak, weak, random)]
    expect(hex(first.master)).toBe(hex(networkKey(weak)))
    expect(hex(first.master)).toBe(hex(second.master))
    expect(hex(first.session)).not.toBe(hex(second.session))
  })
})

describe("DHCP", () => {
  const everyone = (count: number) =>
    DEVICE_IDS.slice(0, count).reduce((state, device) => connect(state, device).state, START)

  it("lends an address in four messages, asking everyone", () => {
    const { state, messages } = connect(START, "laptop")
    expect(messages.map(({ kind }) => kind)).toEqual(["discover", "offer", "request", "ack"])
    const questions = messages.filter(({ from }) => from === "laptop")
    expect(questions.every(({ sourceIp, targetIp }) => sourceIp === "0.0.0.0" && targetIp === BROADCAST)).toBe(true)
    expect(state.online.laptop).toBe("192.168.0.100")
  })

  it("keeps the address of a device that left without a word, and confirms it in two messages", () => {
    const away = disconnect(connect(START, "laptop").state, "laptop")
    expect(freeAddresses(away)).toHaveLength(2)
    const { state, messages } = connect(away, "laptop")
    expect(messages.map(({ kind }) => kind)).toEqual(["request", "ack"])
    expect(state.online.laptop).toBe("192.168.0.100")
  })

  it("leaves the last device without a real address when the pool runs out", () => {
    const { state, messages } = connect(everyone(3), "guest")
    expect(messages).toHaveLength(1)
    expect(isSelfAssigned(state.online.guest)).toBe(true)
  })

  it("renews who is on and takes back the address of who is not", () => {
    const state = wait(wait(disconnect(everyone(3), "tv")))
    expect(state.leases.map(({ device }) => device)).toEqual(["laptop", "phone"])
    expect(state.leases.every(({ expires }) => expires > state.clock)).toBe(true)
    expect(connect(state, "guest").state.online.guest).toBe("192.168.0.102")
  })
})
