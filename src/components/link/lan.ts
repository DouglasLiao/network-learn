import { onScreen } from "@/components/scene/isometric";
import type { Vec3 } from "@/components/scene/topology";
import { encode } from "@/lib/link/crc";

/** In port order: A is on port 1. */
export const HOSTS = ["A", "B", "C", "D"] as const;
export type HostId = (typeof HOSTS)[number];

export const addressOf = (host: HostId) => `02:00:00:00:00:0${host}`;
export const portOf = (host: HostId) => HOSTS.indexOf(host) + 1;

/** x⁴ + x + 1, small enough to follow by hand. */
export const GENERATOR = "10011";
/** Letter G in ASCII. */
export const DATA = "01000111";
export const SENT = encode(DATA, GENERATOR);
export const NO_ERROR = "0".repeat(SENT.length);

export const SWITCH_POSITION: Vec3 = [0, 0, 0];

export const POSITIONS: Readonly<Record<HostId, Vec3>> = {
  A: onScreen(-6, -3.2),
  B: onScreen(6, -3.2),
  C: onScreen(-6, 3.2),
  D: onScreen(6, 3.2),
};
