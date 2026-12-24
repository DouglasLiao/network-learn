import { describe, expect, it } from "vitest"

import { act, arrive, begin, download, isMailboxFull, statusOf, toggleOnline, type MailboxState } from "./mailbox"

const uids = (mails: MailboxState["server"]) => mails.map(({ uid }) => uid)
const imap = begin("imap")

describe("IMAP: a caixa fica no servidor", () => {
  it("o que se lê num aparelho aparece lido no outro", () => {
    const { state } = act(imap, "phone", 1, "read")
    expect(state.server[0]).toMatchObject({ read: true, readOn: "phone" })
    expect(state.devices.laptop.mails).toEqual(state.server)
  })

  it("mudanças sem rede esperam no aparelho e valem na volta", () => {
    let state = toggleOnline(imap, "phone").state
    state = act(state, "phone", 1, "read").state
    state = act(state, "phone", 2, "archive").state
    expect(statusOf(state.devices.phone.mails[1])).toBe("archived")
    expect(state.server).toEqual(imap.server)

    const { state: back, steps } = toggleOnline(state, "phone")
    expect(back.server.map(statusOf)).toEqual(["read", "archived"])
    expect(back.devices.laptop.mails).toEqual(back.server)
    expect(back.devices.phone.waiting).toEqual([])
    expect(back.caughtUp).toBe(true)
    expect(steps[0]).toMatchObject({ line: "read", values: { uid: 1 } })
  })

  it("quem volta recebe também o que mudou sem ele", () => {
    let state = toggleOnline(imap, "laptop").state
    state = arrive(act(state, "phone", 1, "delete").state).state
    expect(uids(state.devices.laptop.mails)).toEqual([1, 2])
    const { state: back } = toggleOnline(state, "laptop")
    expect(uids(back.devices.laptop.mails)).toEqual([2, 3])
    expect(back.caughtUp).toBe(false)
  })

  it("mudar uma mensagem já apagada pelo outro não a traz de volta", () => {
    let state = toggleOnline(imap, "phone").state
    state = act(state, "phone", 1, "archive").state
    state = act(state, "laptop", 1, "delete").state
    const { state: back } = toggleOnline(state, "phone")
    expect(uids(back.server)).toEqual([2])
    expect(uids(back.devices.phone.mails)).toEqual([2])
    expect(back.caughtUp).toBe(false)
  })

  it("repetir uma mudança não diz nada ao servidor", () => {
    const { state } = act(imap, "phone", 1, "read")
    expect(act(state, "laptop", 1, "read")).toEqual({ state, steps: [] })
  })
})

describe("POP3: cada aparelho baixa a sua cópia", () => {
  it("no modo que apaga, o segundo aparelho não acha nada", () => {
    const { state, steps } = download(begin("pop-delete"), "phone")
    expect(state.server).toEqual([])
    expect(uids(state.devices.phone.mails)).toEqual([1, 2])
    expect(state.missed).toBe(false)
    expect(steps.map(({ line, values }) => [line, values])).toEqual([
      ["list", undefined],
      ["listed", { count: 2 }],
      ["retrieve", { number: 1, uid: 1 }],
      ["retrieved", { uid: 1 }],
      ["mark", { number: 1 }],
      ["retrieve", { number: 2, uid: 2 }],
      ["retrieved", { uid: 2 }],
      ["mark", { number: 2 }],
      ["quitDeleting", undefined],
      ["bye", undefined],
    ])

    const other = download(state, "laptop").state
    expect(other.devices.laptop.mails).toEqual([])
    expect(other.missed).toBe(true)
  })

  it("no modo que deixa, os dois baixam, mas cada um cuida da sua", () => {
    let state = download(begin("pop-keep"), "phone").state
    state = download(act(state, "phone", 1, "read").state, "laptop").state
    expect(state.missed).toBe(false)
    expect(uids(state.server)).toEqual([1, 2])
    expect(state.devices.phone.mails[0].read).toBe(true)
    expect(state.devices.laptop.mails[0].read).toBe(false)
  })

  it("não baixa duas vezes a mesma, nem a que apagou", () => {
    let state = download(begin("pop-keep"), "phone").state
    state = act(state, "phone", 1, "delete").state
    const { state: again, steps } = download(arrive(state).state, "phone")
    expect(uids(again.devices.phone.mails)).toEqual([2, 3])
    // The third one in the list of the server, though the only one that is new.
    expect(steps).toContainEqual(expect.objectContaining({ line: "retrieve", values: { number: 3, uid: 3 } }))
  })

  it("não busca sem rede", () => {
    const state = toggleOnline(begin("pop-delete"), "phone").state
    expect(download(state, "phone")).toEqual({ state, steps: [] })
  })
})

it("a caixa tem um limite", () => {
  const full = arrive(arrive(imap).state).state
  expect(isMailboxFull(full)).toBe(true)
  expect(arrive(full).state).toBe(full)
})
