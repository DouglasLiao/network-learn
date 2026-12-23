export type TrafficPacket = {
  id: number;
  from: string;
  to: string;
  /** Fraction of the link already crossed. */
  progress: number;
  /** Seconds since it was dropped, or null while alive. */
  lostFor: number | null;
  trail: string[];
};

type TrafficOptions = {
  source: string;
  destination: string;
  /** Table lookup made by a node at the moment a packet reaches it. */
  nextHop: (at: string) => string | null;
  travelTime: (from: string, to: string) => number;
};

const SEND_INTERVAL = 1.1;
const LOST_VISIBLE_FOR = 0.6;
/** Same purpose as the IP time to live: no packet wanders forever. */
const MAX_HOPS = 16;

/**
 * Packets forwarded hop by hop. No packet carries its route: each node decides with the table
 * it has when the packet arrives, so traffic already in transit follows a route change.
 */
export class TrafficSimulation {
  packets: TrafficPacket[] = [];
  delivered = 0;
  lost = 0;
  /** Nodes visited by the last packet delivered. */
  lastTrail: readonly string[] = [];

  private readonly options: TrafficOptions;
  private nextHop: TrafficOptions["nextHop"];
  private untilNextSend = 0;
  private nextId = 0;

  constructor(options: TrafficOptions) {
    this.options = options;
    this.nextHop = options.nextHop;
  }

  advance(elapsed: number) {
    this.untilNextSend -= elapsed;
    if (this.untilNextSend <= 0) {
      this.untilNextSend += SEND_INTERVAL;
      this.send();
    }
    for (const packet of this.packets) this.move(packet, elapsed);
    this.packets = this.packets.filter(
      ({ to, progress, lostFor }) =>
        !(to === this.options.destination && progress >= 1) && (lostFor === null || lostFor < LOST_VISIBLE_FOR),
    );
  }

  /** Replaces the forwarding tables of every node. */
  updateTables(nextHop: TrafficOptions["nextHop"]) {
    this.nextHop = nextHop;
  }

  /** Drops whatever is crossing a link that just went down. */
  cut(a: string, b: string) {
    for (const packet of this.packets) {
      if ((packet.from === a && packet.to === b) || (packet.from === b && packet.to === a)) this.drop(packet);
    }
  }

  private send() {
    const { source } = this.options;
    const to = this.nextHop(source);
    if (to === null) return;
    this.packets.push({ id: this.nextId++, from: source, to, progress: 0, lostFor: null, trail: [source] });
  }

  private drop(packet: TrafficPacket) {
    if (packet.lostFor !== null) return;
    packet.lostFor = 0;
    this.lost++;
  }

  private move(packet: TrafficPacket, elapsed: number) {
    if (packet.lostFor !== null) {
      packet.lostFor += elapsed;
      return;
    }
    let remaining = elapsed;
    while (remaining > 0) {
      const duration = this.options.travelTime(packet.from, packet.to);
      const needed = (1 - packet.progress) * duration;
      if (remaining < needed) {
        packet.progress += remaining / duration;
        return;
      }
      remaining -= needed;
      packet.progress = 1;
      packet.trail.push(packet.to);

      if (packet.to === this.options.destination) {
        this.delivered++;
        this.lastTrail = packet.trail;
        return;
      }
      const next = packet.trail.length > MAX_HOPS ? null : this.nextHop(packet.to);
      if (next === null) {
        this.drop(packet);
        return;
      }
      packet.from = packet.to;
      packet.to = next;
      packet.progress = 0;
    }
  }
}
