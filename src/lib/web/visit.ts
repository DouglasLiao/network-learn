/** One page visit, from the name typed in the browser to the last byte of the answer. */

export type NodeId = "client" | "resolver" | "root" | "tld" | "authoritative" | "web";
export type Phase = "dns" | "tcp" | "http";

export type Message = {
  from: NodeId;
  to: NodeId;
  phase: Phase;
  title: string;
  /** What travels, close to what tools such as dig and curl show. */
  content: string;
  /** Simulated time from one end to the other, in milliseconds. */
  duration: number;
};

export type Path = "/" | "/foto.jpg" | "/antiga" | "/sumiu";

/** What each side remembers between visits. Times are in simulated seconds. */
export type Memory = Readonly<{
  /** Addresses known to the resolver, by host. Expired ones stay until replaced. */
  addresses: Readonly<Record<string, { ip: string; expiresAt: number }>>;
  /** Zones whose servers the resolver already knows, by name, with their expiry. */
  zones: Readonly<Record<string, number>>;
  /** Version tags of the copies kept by the browser, by URL. */
  copies: Readonly<Record<string, string>>;
}>;

export type Visit = {
  host: string;
  path: Path;
  messages: readonly Message[];
  /** Status of each HTTP answer, in order. The last one is what the reader sees. */
  statuses: readonly number[];
  askedRoot: boolean;
  /** Whether an expired address had to be looked up again. */
  renewed: boolean;
  time: Readonly<Record<Phase, number>>;
};

export const EMPTY_MEMORY: Memory = { addresses: {}, zones: {}, copies: {} };

/** All the names live in the same machine, which tells them apart by the Host header. */
export const WEB_IP = "192.0.2.10";
export const ADDRESS_TTL = 300;
export const ZONE_TTL = 172_800;

const DELAYS: Record<Exclude<NodeId, "client">, number> = {
  resolver: 5,
  root: 20,
  tld: 15,
  authoritative: 40,
  web: 50,
};

const RESOURCES: Record<"/" | "/foto.jpg", { type: string; length: number; etag: string; body: string; transfer: number }> = {
  "/": { type: "text/html", length: 1256, etag: '"p1"', body: "<html>…</html>", transfer: 0 },
  "/foto.jpg": { type: "image/jpeg", length: 84_000, etag: '"f1"', body: "(bytes da imagem)", transfer: 120 },
};

const isValid = (expiresAt: number | undefined, now: number) => expiresAt !== undefined && expiresAt > now;

type Lookup = { messages: Message[]; memory: Memory; askedRoot: boolean; renewed: boolean };

/** The client asks once; the resolver goes from server to server until it finds the address. */
function lookUp(host: string, memory: Memory, now: number): Lookup {
  const domain = host.split(".").slice(-2).join(".");
  const tld = host.split(".").slice(-1)[0];
  const question = `${host}.  IN  A  ?`;
  const answer = (ttl: number) => `${host}.  ${ttl}  IN  A  ${WEB_IP}`;
  const messages: Message[] = [];
  const say = (from: NodeId, to: NodeId, title: string, content: string) => {
    const other = from === "client" || (from === "resolver" && to !== "client") ? to : from;
    messages.push({ from, to, phase: "dns", title, content, duration: DELAYS[other as keyof typeof DELAYS] });
  };

  say("client", "resolver", "O computador pergunta ao resolvedor", question);

  const known = memory.addresses[host];
  if (known && isValid(known.expiresAt, now)) {
    say("resolver", "client", "O resolvedor já sabia a resposta", answer(known.expiresAt - now));
    return { messages, memory, askedRoot: false, renewed: false };
  }

  const zones = { ...memory.zones };
  const knowsDomain = isValid(zones[domain], now);
  const askedRoot = !knowsDomain && !isValid(zones[tld], now);
  if (askedRoot) {
    say("resolver", "root", "O resolvedor pergunta a um servidor raiz", question);
    say("root", "resolver", `A raiz só indica quem cuida de .${tld}`, `${tld}.  ${ZONE_TTL}  IN  NS  a.nic.${tld}.`);
    zones[tld] = now + ZONE_TTL;
  }
  if (!knowsDomain) {
    say("resolver", "tld", `O resolvedor pergunta ao servidor de .${tld}`, question);
    say(
      "tld",
      "resolver",
      `O servidor de .${tld} indica quem cuida de ${domain}`,
      `${domain}.  ${ZONE_TTL}  IN  NS  ns1.${domain}.`,
    );
    zones[domain] = now + ZONE_TTL;
  }
  say("resolver", "authoritative", `O resolvedor pergunta ao servidor de ${domain}`, question);
  say("authoritative", "resolver", "O servidor autoritativo dá o endereço", answer(ADDRESS_TTL));
  say("resolver", "client", "O resolvedor entrega o endereço e guarda uma cópia", answer(ADDRESS_TTL));

  const addresses = { ...memory.addresses, [host]: { ip: WEB_IP, expiresAt: now + ADDRESS_TTL } };
  return { messages, memory: { ...memory, addresses, zones }, askedRoot, renewed: known !== undefined };
}

/** Asks for one path and returns what the server answers to it. */
function request(host: string, path: Path, copy: string | undefined) {
  const condition = copy ? `\nIf-None-Match: ${copy}` : "";
  const ask: Message = {
    from: "client",
    to: "web",
    phase: "http",
    title: copy ? "O navegador pergunta se a cópia ainda vale" : "O navegador faz o pedido",
    content: `GET ${path} HTTP/1.1\nHost: ${host}${condition}`,
    duration: DELAYS.web,
  };
  const reply = (status: number, title: string, content: string, transfer = 0) => {
    const message: Message = { from: "web", to: "client", phase: "http", title, content, duration: DELAYS.web + transfer };
    return { status, messages: [ask, message] };
  };

  if (path === "/antiga") {
    return reply(301, "O servidor diz que a página mudou de lugar", "HTTP/1.1 301 Moved Permanently\nLocation: /");
  }
  if (path === "/sumiu") {
    return reply(404, "O servidor não achou a página", "HTTP/1.1 404 Not Found\nContent-Type: text/html");
  }
  const { type, length, etag, body, transfer } = RESOURCES[path];
  if (copy === etag) {
    return reply(304, "A cópia ainda vale, então nada é reenviado", `HTTP/1.1 304 Not Modified\nETag: ${etag}`);
  }
  return reply(
    200,
    "O servidor envia o conteúdo",
    `HTTP/1.1 200 OK\nContent-Type: ${type}\nContent-Length: ${length}\nETag: ${etag}\n\n${body}`,
    transfer,
  );
}

/** Works out everything that travels in a visit, and what is remembered after it. */
export function visit(host: string, path: Path, before: Memory, now: number): { visit: Visit; memory: Memory } {
  const { messages, memory, askedRoot, renewed } = lookUp(host, before, now);
  const statuses: number[] = [];
  const copies = { ...memory.copies };

  messages.push(
    {
      from: "client",
      to: "web",
      phase: "tcp",
      title: "O computador pede para abrir a conexão",
      content: `SYN  →  ${WEB_IP}, porta 80`,
      duration: DELAYS.web,
    },
    {
      from: "web",
      to: "client",
      phase: "tcp",
      title: "O servidor aceita a conexão",
      content: "SYN-ACK\n\nO ACK que falta segue junto com o pedido HTTP.",
      duration: DELAYS.web,
    },
  );

  let next: Path | null = path;
  while (next) {
    const { status, messages: exchange }: ReturnType<typeof request> = request(host, next, copies[host + next]);
    messages.push(...exchange);
    statuses.push(status);
    if (status === 200) copies[host + next] = RESOURCES[next as keyof typeof RESOURCES].etag;
    next = status === 301 ? "/" : null;
  }

  const time = { dns: 0, tcp: 0, http: 0 };
  for (const { phase, duration } of messages) time[phase] += duration;
  return { visit: { host, path, messages, statuses, askedRoot, renewed, time }, memory: { ...memory, copies } };
}
