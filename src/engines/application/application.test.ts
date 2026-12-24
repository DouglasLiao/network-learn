import { describe, expect, it } from "vitest"

import { ADDRESS_TTL, EMPTY_MEMORY, ZONE_TTL } from "@/constants/application"

import { Playback } from "./playback"
import { visit, type Addresses, type Memory, type Path, type Visit } from "./visit"

const ADDRESSES: Addresses = { home: "/", photo: "/foto.jpg", old: "/antiga", gone: "/sumiu" }

const browse = () => {
  let memory: Memory = EMPTY_MEMORY
  return (host: string, path: Path = "home", now = 0) => {
    const result = visit(host, path, memory, now, ADDRESSES)
    memory = result.memory
    return result.visit
  }
}

const askedServers = ({ messages }: Visit) =>
  messages.filter(({ from, phase }) => from === "resolver" && phase === "dns").map(({ to }) => to)

describe("dns", () => {
  it("walks the whole hierarchy with empty memory", () => {
    const first = browse()("www.example.com")
    expect(askedServers(first)).toEqual(["root", "tld", "authoritative", "client"])
    expect(first).toMatchObject({ askedRoot: true, renewed: false, time: { dns: 160, tcp: 100, http: 100 } })
  })

  it("answers from memory until the address expires", () => {
    const open = browse()
    open("www.example.com")
    expect(askedServers(open("www.example.com", "home", ADDRESS_TTL - 1))).toEqual(["client"])
    const late = open("www.example.com", "home", ADDRESS_TTL)
    expect(askedServers(late)).toEqual(["authoritative", "client"])
    expect(late).toMatchObject({ askedRoot: false, renewed: true })
  })

  it("reuses the part of the hierarchy that names share", () => {
    const open = browse()
    open("www.example.com")
    expect(askedServers(open("blog.example.com"))).toEqual(["authoritative", "client"])
    expect(askedServers(open("www.example.org"))).toEqual(["root", "tld", "authoritative", "client"])
  })

  it("starts from the root again once the zones expire", () => {
    const open = browse()
    open("www.example.com")
    expect(open("www.example.com", "home", ZONE_TTL).askedRoot).toBe(true)
  })
})

describe("http", () => {
  it("validates its copy instead of downloading again, for each address", () => {
    const open = browse()
    expect(open("www.example.com", "photo").time.http).toBe(220)
    const again = open("www.example.com", "photo")
    expect(again).toMatchObject({ statuses: [304], time: { http: 100 } })
    expect(again.messages.at(-2)?.content).toContain('If-None-Match: "f1"')
    expect(open("blog.example.com", "photo").statuses).toEqual([200])
  })

  it("follows redirects in the same connection", () => {
    const { statuses, time, messages } = browse()("www.example.com", "old")
    expect(statuses).toEqual([301, 200])
    expect(time).toMatchObject({ tcp: 100, http: 200 })
    expect(messages.at(-2)?.content).toMatch(/^GET \/ /)
  })

  it("never keeps a copy of an error", () => {
    const open = browse()
    open("www.example.com", "gone")
    expect(open("www.example.com", "gone").statuses).toEqual([404])
  })

  it("always alternates: each message leaves from where the last one arrived", () => {
    const { messages } = browse()("www.example.com", "old")
    messages.slice(1).forEach(({ from }, i) => expect(from).toBe(messages[i].to))
  })
})

describe("playback", () => {
  it("plays to the end and accepts steps within bounds", () => {
    const playback = new Playback()
    playback.advance(1)
    expect(playback.index).toBe(0)
    const { messages } = browse()("www.example.com")
    playback.start(messages)
    for (let i = 0; i < 400; i++) playback.advance(0.05)
    expect(playback.index).toBe(messages.length)
    playback.goTo(messages.length + 5)
    expect(playback.index).toBe(messages.length)
    playback.goTo(-1)
    expect(playback).toMatchObject({ index: 0, progress: 0.5 })
  })
})
