import { DATA, GENERATOR, HOSTS, type HostId } from "@/constants/link"

import { encode } from "./crc"

export const addressOf = (host: HostId) => `02:00:00:00:00:0${host}`
export const portOf = (host: HostId) => HOSTS.indexOf(host) + 1

/** The frame of the lesson, with its check bits. */
export const SENT = encode(DATA, GENERATOR)
export const NO_ERROR = "0".repeat(SENT.length)
