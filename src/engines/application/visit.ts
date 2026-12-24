/** One page visit, from the name typed in the browser to the last byte of the answer. */

import { ADDRESS_TTL, DELAYS, RESOURCES, WEB_IP, ZONE_TTL } from "@/constants/application"

export type NodeId = "client" | "resolver" | "root" | "tld" | "authoritative" | "web"
export type Phase = "dns" | "tcp" | "http"

/** What happens in a message. The interface has a sentence for each. */
export type TitleId =
  | "ask"
  | "known"
  | "askRoot"
  | "rootReferral"
  | "askTld"
  | "tldReferral"
  | "askDomain"
  | "address"
  | "deliver"
  | "connect"
  | "accept"
  | "validate"
  | "request"
  | "moved"
  | "missing"
  | "unchanged"
  | "content"

export type Message = {
  from: NodeId
  to: NodeId
  phase: Phase
  title: TitleId
  /** Zones named by the title. */
  names?: { tld: string, domain: string }
  /** What travels, close to what tools such as dig and curl show. */
  content: string
  /** Simulated time from one end to the other, in milliseconds. */
  duration: number
}

/** Each page of the site answers in a different way. */
export type Path = "home" | "photo" | "old" | "gone"
/** Address of each page, which changes with the language. */
export type Addresses = Readonly<Record<Path, string>>

/** What each side remembers between visits. Times are in simulated seconds. */
export type Memory = Readonly<{
  /** Addresses known to the resolver, by host. Expired ones stay until replaced. */
  addresses: Readonly<Record<string, { ip: string, expiresAt: number }>>
  /** Zones whose servers the resolver already knows, by name, with their expiry. */
  zones: Readonly<Record<string, number>>
  /** Version tags of the copies kept by the browser, by URL. */
  copies: Readonly<Record<string, string>>
}>

export type Visit = {
  host: string
  path: Path
  messages: readonly Message[]
  /** Status of each HTTP answer, in order. The last one is what the reader sees. */
  statuses: readonly number[]
  askedRoot: boolean
  /** Whether an expired address had to be looked up again. */
  renewed: boolean
  time: Readonly<Record<Phase, number>>
}

const isValid = (expiresAt: number | undefined, now: number) => expiresAt !== undefined && expiresAt > now

type Lookup = { messages: Message[], memory: Memory, askedRoot: boolean, renewed: boolean }

/** The client asks once; the resolver goes from server to server until it finds the address. */
function lookUp(host: string, memory: Memory, now: number): Lookup {
  const domain = host.split(".").slice(-2).join(".")
  const tld = host.split(".").slice(-1)[0]
  const question = `${host}.  IN  A  ?`
  const answer = (ttl: number) => `${host}.  ${ttl}  IN  A  ${WEB_IP}`
  const messages: Message[] = []
  const say = (from: NodeId, to: NodeId, title: TitleId, content: string) => {
    const other = from === "client" || (from === "resolver" && to !== "client") ? to : from
    messages.push({ from, to, phase: "dns", title, names: { tld, domain }, content, duration: DELAYS[other as keyof typeof DELAYS] })
  }

  say("client", "resolver", "ask", question)

  const known = memory.addresses[host]
  if (known && isValid(known.expiresAt, now)) {
    say("resolver", "client", "known", answer(known.expiresAt - now))
    return { messages, memory, askedRoot: false, renewed: false }
  }

  const zones = { ...memory.zones }
  const knowsDomain = isValid(zones[domain], now)
  const askedRoot = !knowsDomain && !isValid(zones[tld], now)
  if (askedRoot) {
    say("resolver", "root", "askRoot", question)
    say("root", "resolver", "rootReferral", `${tld}.  ${ZONE_TTL}  IN  NS  a.nic.${tld}.`)
    zones[tld] = now + ZONE_TTL
  }
  if (!knowsDomain) {
    say("resolver", "tld", "askTld", question)
    say("tld", "resolver", "tldReferral", `${domain}.  ${ZONE_TTL}  IN  NS  ns1.${domain}.`)
    zones[domain] = now + ZONE_TTL
  }
  say("resolver", "authoritative", "askDomain", question)
  say("authoritative", "resolver", "address", answer(ADDRESS_TTL))
  say("resolver", "client", "deliver", answer(ADDRESS_TTL))

  const addresses = { ...memory.addresses, [host]: { ip: WEB_IP, expiresAt: now + ADDRESS_TTL } }
  return { messages, memory: { ...memory, addresses, zones }, askedRoot, renewed: known !== undefined }
}

/** Asks for one path and returns what the server answers to it. */
function request(host: string, path: Path, copy: string | undefined, addresses: Addresses) {
  const condition = copy ? `\nIf-None-Match: ${copy}` : ""
  const ask: Message = {
    from: "client",
    to: "web",
    phase: "http",
    title: copy ? "validate" : "request",
    content: `GET ${addresses[path]} HTTP/1.1\nHost: ${host}${condition}`,
    duration: DELAYS.web,
  }
  const reply = (status: number, title: TitleId, content: string, transfer = 0) => {
    const message: Message = { from: "web", to: "client", phase: "http", title, content, duration: DELAYS.web + transfer }
    return { status, messages: [ask, message] }
  }

  if (path === "old") {
    return reply(301, "moved", `HTTP/1.1 301 Moved Permanently\nLocation: ${addresses.home}`)
  }
  if (path === "gone") {
    return reply(404, "missing", "HTTP/1.1 404 Not Found\nContent-Type: text/html")
  }
  const { type, length, etag, body, transfer } = RESOURCES[path]
  if (copy === etag) {
    return reply(304, "unchanged", `HTTP/1.1 304 Not Modified\nETag: ${etag}`)
  }
  return reply(
    200,
    "content",
    `HTTP/1.1 200 OK\nContent-Type: ${type}\nContent-Length: ${length}\nETag: ${etag}\n\n${body}`,
    transfer,
  )
}

/** Works out everything that travels in a visit, and what is remembered after it. */
export function visit(
  host: string,
  path: Path,
  before: Memory,
  now: number,
  addresses: Addresses,
): { visit: Visit, memory: Memory } {
  const { messages, memory, askedRoot, renewed } = lookUp(host, before, now)
  const statuses: number[] = []
  const copies = { ...memory.copies }

  messages.push(
    {
      from: "client",
      to: "web",
      phase: "tcp",
      title: "connect",
      content: `SYN  →  ${WEB_IP}:80`,
      duration: DELAYS.web,
    },
    {
      from: "web",
      to: "client",
      phase: "tcp",
      title: "accept",
      content: "SYN-ACK",
      duration: DELAYS.web,
    },
  )

  let next: Path | null = path
  while (next) {
    const { status, messages: exchange }: ReturnType<typeof request> = request(host, next, copies[host + addresses[next]], addresses)
    messages.push(...exchange)
    statuses.push(status)
    if (status === 200) copies[host + addresses[next]] = RESOURCES[next as keyof typeof RESOURCES].etag
    next = status === 301 ? "home" : null
  }

  const time = { dns: 0, tcp: 0, http: 0 }
  for (const { phase, duration } of messages) time[phase] += duration
  return { visit: { host, path, messages, statuses, askedRoot, renewed, time }, memory: { ...memory, copies } }
}
