import { isIntact, type Bits } from "./crc";

export const BROADCAST = "broadcast";

export type LanFrame = {
  id: number;
  /** Host at the far end of the cable being crossed. */
  host: string;
  direction: "to-switch" | "to-host";
  source: string;
  destination: string;
  bits: Bits;
  corrupted: boolean;
  /** Fraction of the cable already crossed. */
  progress: number;
  /** Seconds since it was discarded, or null while alive. */
  discardedFor: number | null;
};

export type Outcome = "delivered" | "delivered-corrupted" | "ignored";

export type LanEvent = {
  kind: "flooded" | "forwarded" | "rejected";
  source: string;
  destination: string;
};

export type LanState = Readonly<{
  /** Port where each address was last seen, by host. */
  table: Readonly<Record<string, number>>;
  /** What each host did with the latest frame. */
  outcomes: Readonly<Record<string, Outcome>>;
  lastEvent: LanEvent | null;
  flooded: number;
  forwarded: number;
  rejected: number;
  delivered: number;
  /** Frames that arrived wrong at their destination without anyone noticing. */
  undetected: number;
}>;

const EMPTY: LanState = {
  table: {},
  outcomes: {},
  lastEvent: null,
  flooded: 0,
  forwarded: 0,
  rejected: 0,
  delivered: 0,
  undetected: 0,
};

const CABLE_TIME = 1.1;
const DISCARD_VISIBLE_FOR = 0.6;

/** Hosts around one store-and-forward switch that learns addresses from the frames it accepts. */
export class SwitchedLan {
  frames: LanFrame[] = [];
  /** Replaced, never mutated, so the interface can compare references. */
  state = EMPTY;

  /** Hosts by port: the first one is on port 1. */
  private readonly hosts: readonly string[];
  private readonly generator: Bits;
  private nextId = 0;

  constructor(hosts: readonly string[], generator: Bits) {
    this.hosts = hosts;
    this.generator = generator;
  }

  send(frame: Pick<LanFrame, "source" | "destination" | "bits" | "corrupted">) {
    this.update({ outcomes: {} });
    this.transmit({ ...frame, host: frame.source, direction: "to-switch" });
  }

  /** Same effect as restarting the switch. */
  forgetAddresses() {
    this.update({ table: {}, outcomes: {}, lastEvent: null });
  }

  advance(elapsed: number) {
    for (const frame of [...this.frames]) {
      if (frame.discardedFor !== null) {
        frame.discardedFor += elapsed;
        continue;
      }
      frame.progress += elapsed / CABLE_TIME;
      if (frame.progress < 1) continue;
      if (frame.direction === "to-switch") this.arriveAtSwitch(frame);
      else this.arriveAtHost(frame);
    }
    this.frames = this.frames.filter(
      ({ progress, discardedFor }) => (discardedFor === null ? progress < 1 : discardedFor < DISCARD_VISIBLE_FOR),
    );
  }

  private arriveAtSwitch(frame: LanFrame) {
    const { source, destination, bits, corrupted } = frame;
    if (!isIntact(bits, this.generator)) {
      this.discard(frame);
      this.update({ rejected: this.state.rejected + 1, lastEvent: { kind: "rejected", source, destination } });
      return;
    }

    const table = { ...this.state.table, [source]: this.portOf(source) };
    const known = table[destination];
    const outputs = known === undefined ? this.hosts.filter((host) => host !== source) : [this.hosts[known - 1]];
    const kind = known === undefined ? "flooded" : "forwarded";
    this.update({ table, [kind]: this.state[kind] + 1, lastEvent: { kind, source, destination } });
    for (const host of outputs) this.transmit({ source, destination, bits, corrupted, host, direction: "to-host" });
  }

  private arriveAtHost(frame: LanFrame) {
    const { host, destination, corrupted } = frame;
    const { outcomes, delivered, undetected } = this.state;
    if (destination !== host && destination !== BROADCAST) {
      this.discard(frame);
      this.update({ outcomes: { ...outcomes, [host]: "ignored" } });
      return;
    }
    this.update({
      outcomes: { ...outcomes, [host]: corrupted ? "delivered-corrupted" : "delivered" },
      delivered: delivered + 1,
      undetected: undetected + (corrupted ? 1 : 0),
    });
  }

  private portOf(host: string) {
    return this.hosts.indexOf(host) + 1;
  }

  private transmit(frame: Omit<LanFrame, "id" | "progress" | "discardedFor">) {
    this.frames.push({ ...frame, id: this.nextId++, progress: 0, discardedFor: null });
  }

  private discard(frame: LanFrame) {
    frame.progress = 1;
    frame.discardedFor = 0;
  }

  private update(change: Partial<LanState>) {
    this.state = { ...this.state, ...change };
  }
}
