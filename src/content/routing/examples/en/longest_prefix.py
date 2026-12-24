"""Chooses the route with the longest prefix."""

from ipaddress import ip_address, ip_network

TABLE = {
    ip_network("0.0.0.0/0"): "provider",
    ip_network("10.0.0.0/8"): "head office",
    ip_network("10.20.0.0/16"): "branch",
}


def next_hop(destination):
    ip = ip_address(destination)
    networks = [net for net in TABLE if ip in net]
    best = max(networks, key=lambda n: n.prefixlen)
    return TABLE[best]


def main():
    print(next_hop("10.20.3.4"))  # branch
    print(next_hop("10.99.0.1"))  # head office
    print(next_hop("8.8.8.8"))  # provider


if __name__ == "__main__":
    main()
