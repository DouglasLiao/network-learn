import type { ColorToken } from "@/constants/colors"

/* ---- Joining the network ---- */

/** Name of the network where nothing on the screen depends on it. The lesson about joining has one per language. */
export const SSID = "Casa"
/** The passwords themselves come from the messages, so that they are easy to read in every language. */
export const PASSWORD_IDS = ["weak", "strong"] as const
export type PasswordId = (typeof PASSWORD_IDS)[number]
/** Limits of a WPA2 password, in characters. */
export const PASSWORD_LENGTH = { min: 8, max: 63 }
/** What people often choose, and Eva tries first. Has the weak password of every language. */
export const COMMON_PASSWORDS = ["12345678", "password", "qwertyui", "sun12345", "sol12345", "iloveyou"]

/** MAC addresses, with the bit of the ones made up locally. */
export const ROUTER_MAC = [0x02, 0x00, 0x00, 0x00, 0x00, 0x01]
export const LAPTOP_MAC = [0x02, 0x00, 0x00, 0x00, 0x00, 0x50]
/** Bytes of each random number of the handshake. */
export const NONCE_LENGTH = 32
/** Rounds of hashing between the password and the key, set by the standard to slow down guessing. */
export const KEY_ROUNDS = 4096
export const KEY_LENGTH = 32

export const JOIN_PHASES = ["find", "introduce", "key"] as const
export type JoinPhase = (typeof JOIN_PHASES)[number]

export const JOIN_STEPS = [
  { id: "probe-request", phase: "find", broadcast: true },
  { id: "probe-response", phase: "find", broadcast: false },
  { id: "auth-request", phase: "introduce", broadcast: false },
  { id: "auth-response", phase: "introduce", broadcast: false },
  { id: "association-request", phase: "introduce", broadcast: false },
  { id: "association-response", phase: "introduce", broadcast: false },
  { id: "key-1", phase: "key", broadcast: false },
  { id: "key-2", phase: "key", broadcast: false },
  { id: "key-3", phase: "key", broadcast: false },
  { id: "key-4", phase: "key", broadcast: false },
] as const satisfies readonly { id: string, phase: JoinPhase, broadcast: boolean }[]
export type JoinStepId = (typeof JOIN_STEPS)[number]["id"]

/* ---- Getting an address ---- */

export const DEVICE_IDS = ["laptop", "phone", "tv", "guest"] as const
export type DeviceId = (typeof DEVICE_IDS)[number]

export const ROUTER_ADDRESS = "192.168.0.1"
/** Addresses that the router lends, one after the other. */
export const FIRST_ADDRESS = 100
export const addressAt = (position: number) => `192.168.0.${FIRST_ADDRESS + position}`
export const POOL_RANGE = { min: 2, max: 4 }
export const INITIAL_POOL = 3
/** Minutes. Real networks lend for hours or days. */
export const LEASE_TIME = 60
export const TIME_STEP = 30
/** Range that a computer picks from by itself when nobody answers (RFC 3927). */
export const SELF_ASSIGNED: Record<DeviceId, string> = {
  laptop: "169.254.80.12",
  phone: "169.254.17.203",
  tv: "169.254.141.9",
  guest: "169.254.33.77",
}

export type DhcpKind = "discover" | "offer" | "request" | "ack"

/* ---- Stage ---- */

export type AirKind = "open" | "key" | "ask" | "answer"
export const AIR_COLORS: Record<AirKind, ColorToken> = {
  open: "layer-link",
  key: "packet",
  ask: "packet",
  answer: "layer-network",
}
export const JOIN_LEGEND = ["open", "key"] as const satisfies readonly AirKind[]
export const DHCP_LEGEND = ["ask", "answer"] as const satisfies readonly AirKind[]
/** Seconds that a message stays in the air. */
export const AIR_TIME_ON_SCREEN = { min: 1, max: 1 }

/* ---- Covering the house. Distances in meters, powers in dBm, losses in dB ---- */

export type Point = Readonly<{ x: number, z: number }>
export type Wall = Readonly<{ from: Point, to: Point }>

/** Where the notebook may be, in cells of one meter. The last three columns are the yard. */
export const FLOOR = { columns: 15, rows: 8 }
export const ACCESS_POINT: Point = { x: 1.5, z: 2.2 }
export const NEIGHBOR: Point = { x: 17.5, z: 2.2 }
/** All of brick. Doors and windows were left out. */
export const WALLS: readonly Wall[] = [
  { from: { x: 5, z: 0 }, to: { x: 5, z: 8 } },
  { from: { x: 9, z: 0 }, to: { x: 9, z: 8 } },
  { from: { x: 12, z: 0 }, to: { x: 12, z: 8 } },
  { from: { x: 5, z: 4 }, to: { x: 12, z: 4 } },
  { from: { x: 15, z: 0 }, to: { x: 15, z: 8 } },
]

/** The places, each one up to a column and within its rows. */
export const ROOMS = [
  { id: "living", before: 5, rows: [0, 8] },
  { id: "kitchen", before: 9, rows: [0, 4] },
  { id: "bedroom", before: 9, rows: [4, 8] },
  { id: "bathroom", before: 12, rows: [0, 4] },
  { id: "office", before: 12, rows: [4, 8] },
  { id: "yard", before: 15, rows: [0, 8] },
] as const
export type RoomId = (typeof ROOMS)[number]["id"]

/**
 * The id is the band in GHz. `frequency` and `width` in MHz. A wall costs more as the frequency goes up; the values are typical of brick.
 * `subcarriers` are the ones that carry data in a channel of that width (802.11ac).
 */
export const BANDS = [
  { id: "2.4", frequency: 2437, width: 20, wallLoss: 5, subcarriers: 52 },
  { id: "5", frequency: 5210, width: 80, wallLoss: 10, subcarriers: 234 },
  { id: "6", frequency: 6185, width: 160, wallLoss: 12, subcarriers: 468 },
] as const
export type BandId = (typeof BANDS)[number]["id"]

export const TRANSMIT_POWER = 20
/** How fast the signal fades with distance: 2 in free space, more among furniture and people. */
export const PATH_EXPONENT = 3
/** Thermal noise in 1 Hz, and what the receiver itself adds. */
export const NOISE = { density: -174, figure: 6 }
/** From here up, a radio understands another one in its channel, and waits for its turn. */
export const CARRIER_SENSE = -82
/** Seconds of each symbol. */
export const SYMBOL_TIME = 4e-6

/** From the slowest to the fastest. `snr` is the least that each one needs, in dB: usual values, not from the standard. */
export const MODULATIONS = [
  { name: "BPSK", points: 2, bits: 1, coding: [1, 2], snr: 2 },
  { name: "QPSK", points: 4, bits: 2, coding: [1, 2], snr: 5 },
  { name: "QPSK", points: 4, bits: 2, coding: [3, 4], snr: 9 },
  { name: "16-QAM", points: 16, bits: 4, coding: [1, 2], snr: 11 },
  { name: "16-QAM", points: 16, bits: 4, coding: [3, 4], snr: 15 },
  { name: "64-QAM", points: 64, bits: 6, coding: [2, 3], snr: 18 },
  { name: "64-QAM", points: 64, bits: 6, coding: [3, 4], snr: 20 },
  { name: "64-QAM", points: 64, bits: 6, coding: [5, 6], snr: 25 },
  { name: "256-QAM", points: 256, bits: 8, coding: [3, 4], snr: 29 },
] as const
export type Modulation = (typeof MODULATIONS)[number]

/** Channels of the 2.4 GHz band, 5 MHz apart. */
export const CHANNELS = { min: 1, max: 11, step: 5, first: 2412 }
export const NEIGHBOR_CHANNEL = 6
export const COVERAGE_START = { band: "2.4", channel: NEIGHBOR_CHANNEL, column: 6, row: 5 } as const
/** Mb/s to reach with a wall in the way. */
export const FAST_RATE = 550

export const MODULATION_COLORS: Record<Modulation["name"], ColorToken> = {
  "256-QAM": "done",
  "64-QAM": "chart-teal",
  "16-QAM": "packet",
  QPSK: "chart-orange",
  BPSK: "danger",
}
/** Where no modulation gets through. */
export const NO_LINK_COLOR: ColorToken = "scene-cable"
/** Drawing area of the channels, in SVG units. */
export const SPECTRUM = { width: 380, height: 84, floor: 64, mine: 46, theirs: 30, slope: 5 }

/* ---- Privacy ---- */

export const PROTECTIONS = ["open", "wpa2", "wpa3"] as const
export type ProtectionId = (typeof PROTECTIONS)[number]
/** Password of the network in the lesson, never shown. Whether it is easy to guess is a matter for another lesson. */
export const SHARED_PASSWORD = "trail-cloud-7-giraffe"

/** What the notebook sends, in this order: a question to the DNS, and a visit to a site of each kind. */
export const TRAFFIC = ["dns", "http", "https"] as const
export type TrafficId = (typeof TRAFFIC)[number]

/**
 * Group where the numbers of WPA3 live here: a prime p = 2q + 1. It has 63 bits, when the usual groups are as strong as
 * thousands of them.
 */
export const SAE_PRIME = "9223372036854771239"

export const PRIVACY_MODES = ["recording", "twin"] as const
export type PrivacyMode = (typeof PRIVACY_MODES)[number]
export type WiretapPlace = "laptop" | "router" | "twin" | "site"
export const WIRETAP_COLORS = { key: "layer-link", data: "packet", stolen: "danger" } as const satisfies Record<
  string,
  ColorToken
>
export const RECORDING_LEGEND = [
  { id: "joining", color: WIRETAP_COLORS.key },
  { id: "data", color: WIRETAP_COLORS.data },
  { id: "closed", color: "scene-cable" },
  { id: "opened", color: WIRETAP_COLORS.stolen },
] as const satisfies readonly { id: string, color: ColorToken }[]
export const TWIN_LEGEND = [
  { id: "joining", color: WIRETAP_COLORS.key },
  { id: "request", color: WIRETAP_COLORS.data },
  { id: "stolen", color: WIRETAP_COLORS.stolen },
] as const satisfies readonly { id: string, color: ColorToken }[]

export const TWIN_SITES = [
  { id: "http", host: "clube.example" },
  { id: "https", host: "banco.example" },
] as const
export type TwinSiteId = (typeof TWIN_SITES)[number]["id"]

/* ---- Connected, without internet ---- */

export type DiagnosisPlace = "laptop" | "router" | "provider" | "outside" | "site"
export const OUTSIDE_ADDRESS = "203.0.113.9"
export const SITE = { name: "loja.example", address: "198.51.100.20" }
/** Nobody has this address. */
export const WRONG_GATEWAY = "192.168.0.254"

export const TESTS = [
  { id: "address", command: "ipconfig" },
  { id: "router", command: `ping ${ROUTER_ADDRESS}` },
  { id: "outside", command: `ping ${OUTSIDE_ADDRESS}` },
  { id: "name", command: `nslookup ${SITE.name}` },
  { id: "page", command: `curl http://${SITE.name}` },
] as const
export type TestId = (typeof TESTS)[number]["id"]

export const FAULTS = ["dhcp", "gateway", "dns", "portal", "provider", "site"] as const
export type FaultId = (typeof FAULTS)[number]

/** Tests enough to tell any of the faults, when well chosen. */
export const FEW_TESTS = 2
/** Different faults to solve. */
export const FAULTS_TO_SOLVE = 3
/** Seconds that a packet takes from one place to the next. */
export const DIAGNOSIS_TIME_ON_SCREEN = { min: 0.55, max: 0.55 }
/** Color of the packet at each part of the trip. */
export const PROBE_COLORS = { question: "packet", answer: "layer-network", lost: "danger" } as const satisfies Record<
  string,
  ColorToken
>
