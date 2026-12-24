"""Traceroute over a simulated route."""

ROUTE = ["A", "B", "D", "E", "G", "server"]


def send(ttl):
    """Returns who answered and why."""
    for node in ROUTE[:-1]:
        ttl -= 1
        if ttl == 0:
            return node, "time exceeded"
    return ROUTE[-1], "arrived"


def main():
    for ttl in range(1, 9):
        who, reason = send(ttl)
        print(f"TTL {ttl}: {who}, {reason}")
        if reason == "arrived":
            break


if __name__ == "__main__":
    main()

# TTL 1: A, time exceeded
# TTL 2: B, time exceeded
# TTL 3: D, time exceeded
# TTL 4: E, time exceeded
# TTL 5: G, time exceeded
# TTL 6: server, arrived
