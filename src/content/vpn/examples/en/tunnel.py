"""One IP packet inside another, byte by byte."""
import ipaddress
import struct


def ip(source, target, protocol, payload):
    header = struct.pack(
        "!BBHHHBBH4s4s",
        0x45,  # IPv4, 20 bytes
        0,
        20 + len(payload),
        0,
        0,
        64,  # TTL
        protocol,
        0,  # The checksum is left out here.
        ipaddress.ip_address(source).packed,
        ipaddress.ip_address(target).packed,
    )
    return header + payload


def show(name, packet):
    source = ipaddress.ip_address(packet[12:16])
    target = ipaddress.ip_address(packet[16:20])
    print(f"{name}: {source} -> {target}, {len(packet)} B")


def wrapped(size):
    """Bytes on the wire, with ESP, AES-GCM and UDP."""
    sealed = -(-(size + 2) // 4) * 4
    return 20 + 8 + 8 + 8 + sealed + 16


TCP, IP_IN_IP = 6, 4
inner = ip("10.8.0.7", "10.0.0.5", TCP, bytes(80))
outer = ip(
    "192.0.2.30", "198.51.100.1", IP_IN_IP, inner
)
show("The router sees", outer)
show("The gateway opens", outer[20:])
for size in (100, 1438, 1439):
    fits = wrapped(size) <= 1500
    print(size, "->", wrapped(size), fits)
# The router sees: 192.0.2.30 -> 198.51.100.1, 120 B
# The gateway opens: 10.8.0.7 -> 10.0.0.5, 100 B
# 100 -> 164 True
# 1438 -> 1500 True
# 1439 -> 1504 False
