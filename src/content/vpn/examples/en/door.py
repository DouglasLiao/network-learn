"""The gateway checks what came out of the tunnel."""
from ipaddress import ip_address, ip_network

# For each SPI: who it is, from where and to where.
INSIDE = "10.0.0.0/24"
AGREEMENTS = {
    0x5A1C: ("Ana", "10.8.0.7/32", INSIDE),
    0x7E02: ("Branch", "10.2.0.0/16", INSIDE),
}


def check(spi, source, target):
    if spi not in AGREEMENTS:
        return "stop: no agreement, no key"
    # Number, integrity and decryption go here.
    who, origin, reach = AGREEMENTS[spi]
    if ip_address(source) not in ip_network(origin):
        return f"stop: {who} is not {source}"
    if ip_address(target) not in ip_network(reach):
        return f"stop: {who} cannot go to {target}"
    return f"deliver: {who} -> {target}"


print(check(0x5A1C, "10.8.0.7", "10.0.0.5"))
print(check(0x7E02, "10.2.0.15", "10.0.0.5"))
print(check(0x7E02, "10.8.0.7", "10.0.0.5"))
print(check(0x5A1C, "10.8.0.7", "10.0.9.4"))
print(check(0x33F0, "10.8.0.7", "10.0.0.5"))
# deliver: Ana -> 10.0.0.5
# deliver: Branch -> 10.0.0.5
# stop: Branch is not 10.8.0.7
# stop: Ana cannot go to 10.0.9.4
# stop: no agreement, no key
