import { describe, expect, it } from "vitest";

import { FULL_ROUND, Perimeter, type Settings } from "./perimeter";
import { ConnectionTable, decide, shadowOf, type Packet, type Rule } from "./policy";

let nextId = 0;
const rule = (
  action: Rule["action"],
  source: Rule["source"] = "any",
  destination: Rule["destination"] = "any",
  port: Rule["port"] = "any",
): Rule => ({ id: nextId++, action, source, destination, port });

const SSH: Packet = { source: "attacker", destination: "server", sourcePort: 50_000, destinationPort: 22 };
const NEEDED = [
  rule("allow", "any", "server", 443),
  rule("allow", "admin", "server", 22),
  rule("allow", "company", "any", 443),
];

const run = (settings: Settings, seconds = 40) => {
  const perimeter = new Perimeter(settings);
  for (let i = 0; i < seconds * 20; i++) perimeter.advance(0.05);
  return perimeter;
};

describe("policy", () => {
  it("lets the first matching rule decide, and denies by default", () => {
    const deny = rule("deny", "any", "server", 22);
    expect(decide(SSH, [], null)).toEqual({ action: "deny", by: "default" });
    expect(decide(SSH, [rule("allow"), deny], null).action).toBe("allow");
    expect(decide(SSH, [deny, rule("allow")], null)).toEqual({ action: "deny", by: deny });
  });

  it("matches each field", () => {
    expect(decide(SSH, [rule("allow", "admin", "server", 22)], null).action).toBe("deny");
    expect(decide({ ...SSH, source: "admin" }, [rule("allow", "admin", "server", 22)], null).action).toBe("allow");
    expect(decide({ ...SSH, source: "employee" }, [rule("allow", "company")], null).action).toBe("allow");
    expect(decide(SSH, [rule("allow", "any", "employee")], null).action).toBe("deny");
  });

  it("recognizes only true replies", () => {
    const connections = new ConnectionTable();
    connections.add({ source: "employee", destination: "site", sourcePort: 50_123, destinationPort: 443 });
    const reply: Packet = { source: "site", destination: "employee", sourcePort: 443, destinationPort: 50_123 };
    expect(decide(reply, [], connections)).toEqual({ action: "allow", by: "connection" });
    expect(decide({ ...reply, source: "attacker" }, [], connections).action).toBe("deny");
    expect(decide({ ...reply, destinationPort: 50_124 }, [], connections).action).toBe("deny");
  });

  it("finds rules that can never be used", () => {
    const all = rule("allow");
    const ssh = rule("deny", "any", "server", 22);
    expect(shadowOf([all, ssh], 1)).toBe(all);
    expect(shadowOf([ssh, all], 1)).toBeUndefined();
    expect(shadowOf([rule("deny", "admin"), ssh], 1)).toBeUndefined();
  });
});

describe("perimeter", () => {
  it("lets every attack in when everything is allowed", () => {
    const { state } = run({ rules: [rule("allow")], stateful: false, webPort: 80 });
    expect(state.attacksAllowed).toBeGreaterThan(6);
    expect(state).toMatchObject({ wantedDenied: 0, privateLogin: false });
  });

  it("blocks everyone when nothing is allowed", () => {
    const { state } = run({ rules: [], stateful: true, webPort: 443 });
    expect(state.wantedDenied).toBeGreaterThan(6);
    expect(state).toMatchObject({ attacksAllowed: 0, privateLogin: false });
  });

  it("gets everything right with the needed rules and memory of connections", () => {
    const { state } = run({ rules: NEEDED, stateful: true, webPort: 443 });
    expect(state).toMatchObject({ attacksAllowed: 0, wantedDenied: 0, privateLogin: true });
    expect(state.correctStreak).toBeGreaterThan(2 * FULL_ROUND);
  });

  it("cannot be right without memory, with or without a rule for replies", () => {
    expect(run({ rules: NEEDED, stateful: false, webPort: 443 }).state.wantedDenied).toBeGreaterThan(0);
    const open = [...NEEDED, rule("allow", "any", "employee")];
    const { state } = run({ rules: open, stateful: false, webPort: 443 });
    expect(state.wantedDenied).toBe(0);
    expect(state.attacksAllowed).toBeGreaterThan(0);
    expect(state.correctStreak).toBeLessThan(FULL_ROUND);
  });

  it("starts the score over when the settings change", () => {
    const perimeter = run({ rules: [], stateful: false, webPort: 80 });
    perimeter.configure({ stateful: true });
    expect(perimeter.state).toMatchObject({ wantedDenied: 0, lastDecision: null, settings: { stateful: true } });
  });
});
