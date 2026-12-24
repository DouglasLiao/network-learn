"""The question that comes before the first ping."""
import struct
from ipaddress import ip_address, ip_interface

ME = ip_interface("192.168.0.10/24")
ROUTER = ip_address("192.168.0.1")
MY_MAC = bytes.fromhex("00005e005310")
EVERYONE = b"\xff" * 6


def next_hop(destination):
    """Whose MAC is still missing?"""
    ip = ip_address(destination)
    return ip if ip in ME.network else ROUTER


def question(target):
    # frame: destination, source and type ARP
    frame = EVERYONE + MY_MAC + b"\x08\x06"
    # Ethernet, IPv4, 6 and 4 bytes, question
    arp = struct.pack(
        "!HHBBH", 1, 0x0800, 6, 4, 1
    )
    arp += MY_MAC + ME.ip.packed
    # the MAC we look for is set to zero
    return frame + arp + bytes(6) + target.packed


def main():
    for ip in ("192.168.0.30", "192.0.2.10"):
        print(ip, "-> MAC of", next_hop(ip))
    # 192.168.0.30 -> MAC of 192.168.0.30
    # 192.0.2.10 -> MAC of 192.168.0.1

    data = question(next_hop("192.168.0.30"))
    print(len(data), "bytes")  # 42 bytes
    print(data[:14].hex(" "))
    # ff ff ff ff ff ff 00 00 5e 00 53 10 08 06


if __name__ == "__main__":
    main()
