import { describe, expect, it } from "vitest"

import { ADDRESSES, RESOLVERS, SITE_NAMES, type SiteName } from "@/constants/vpn"

import { hasLeak, hasTwoAnswers, isDivided, open, resolverFor, START, withSettings, type NameSettings } from "./names"

const visit = (settings: NameSettings, state = START) => open(withSettings(state, settings))
const latestOf = (settings: NameSettings) => visit(settings).state.latest!

const INTRANET: SiteName = "intranet.empresa.example"
const WWW: SiteName = "www.empresa.example"
const PAPER: SiteName = "jornal.example"

describe("who gets the question", () => {
  it("divides the names by domain", () => {
    const asked = SITE_NAMES.map((site) => resolverFor({ site, resolver: "split", route: "company" }))
    expect(asked).toEqual(["office", "office", "cafe"])
  })

  it("only knows internal names inside the company", () => {
    const outside = visit({ site: INTRANET, resolver: "cafe", route: "company" })
    expect(outside.state.latest).toMatchObject({ answer: null, cafe: "question", public: "question", office: null })
    // Without an address there is no connection.
    expect(outside.steps.at(-1)).toMatchObject({ id: "cafeFails", to: "you", tone: "failed", answer: null })
    expect(latestOf({ site: INTRANET, resolver: "office", route: "company" })).toMatchObject({
      answer: ADDRESSES.internal,
      cafe: null,
      public: null,
    })
  })

  it("asks the public DNS about names that are not of the company", () => {
    const { state, steps } = visit({ site: PAPER, resolver: "office", route: "company" })
    expect(state.latest).toMatchObject({ answer: ADDRESSES.site, office: "question", public: "question" })
    expect(steps.some(({ from, to }) => from === "office" && to === "public")).toBe(true)
  })
})

describe("who learns the name", () => {
  it("leaks the question even with everything in the tunnel", () => {
    const { state, steps } = visit({ site: PAPER, resolver: "cafe", route: "all" })
    expect(state.latest).toMatchObject({ cafe: "question", office: "connection" })
    expect(hasLeak(state.visits)).toBe(true)
    expect(steps.filter(({ tone }) => tone === "sealed")).toHaveLength(1)
    expect(hasLeak([latestOf({ site: PAPER, resolver: "cafe", route: "company" })])).toBe(false)
  })

  it("shows the café a direct connection, even if the question was hidden", () => {
    expect(latestOf({ site: PAPER, resolver: "office", route: "company" }).cafe).toBe("connection")
    expect(latestOf({ site: PAPER, resolver: "office", route: "all" }).cafe).toBeNull()
  })

  it("never shows a name on a packet inside the tunnel", () => {
    for (const site of SITE_NAMES)
      for (const resolver of RESOLVERS)
        for (const route of ["company", "all"] as const) {
          const { steps } = visit({ site, resolver, route })
          for (const { tone, caption } of steps) if (tone === "sealed") expect(caption).toBe("sealed")
          steps.slice(1).forEach(({ from }, i) => {
            // Each step leaves from where the previous one ended, or from the computer when the connection starts.
            expect([steps[i].to, "you"]).toContain(from)
          })
        }
  })
})

it("gives two addresses to the same name", () => {
  const outside = visit({ site: WWW, resolver: "cafe", route: "company" }).state
  expect(hasTwoAnswers(outside.visits)).toBe(false)
  expect(hasTwoAnswers(visit({ site: WWW, resolver: "office", route: "company" }, outside).state.visits)).toBe(true)
  // A name that failed on one side does not count.
  const failed = visit({ site: INTRANET, resolver: "cafe", route: "company" }).state
  expect(hasTwoAnswers(visit({ site: INTRANET, resolver: "office", route: "company" }, failed).state.visits)).toBe(false)
})

it("only keeps the two worlds apart with divided names and a divided VPN", () => {
  const apart = RESOLVERS.flatMap((resolver) =>
    (["company", "all"] as const).flatMap((route) => {
      const first = visit({ site: INTRANET, resolver, route }).state
      return isDivided(visit({ site: PAPER, resolver, route }, first).state.visits) ? [`${resolver} ${route}`] : []
    }),
  )
  expect(apart).toEqual(["split company"])
})
