"""A STUN question and how to read the answer."""
import ipaddress
import struct

MAGIC = 0x2112A442  # The same in every STUN message.
REQUEST, RESPONSE = 0x0001, 0x0101
ADDRESS = 0x0020  # XOR-MAPPED-ADDRESS


def ask(code):
    # Type, size of the attributes, magic and code.
    top = struct.pack("!HHI", REQUEST, 0, MAGIC)
    return top + code


def answer(request, ip, port):
    """The server says where it saw the request from."""
    code = request[8:20]
    number = int(ipaddress.IPv4Address(ip))
    value = struct.pack(
        "!BBHI",
        0,
        1,  # IPv4
        port ^ (MAGIC >> 16),
        number ^ MAGIC,
    )
    body = struct.pack("!HH", ADDRESS, 8) + value
    top = struct.pack("!HHI", RESPONSE, 12, MAGIC)
    return top + code + body


def read(response):
    _, _, port, ip = struct.unpack(
        "!BBHI", response[24:32]
    )
    port ^= MAGIC >> 16
    seen = ipaddress.IPv4Address(ip ^ MAGIC)
    return f"{seen}:{port}"


request = ask(b"twelve bytes")
print(len(request), "bytes")
print(request.hex(" ", 4))
# The router swapped the address on the way.
response = answer(request, "192.0.2.10", 61001)
print("The world sees me at", read(response))
# 20 bytes
# 00010000 2112a442 7477656c 76652062 79746573
# The world sees me at 192.0.2.10:61001
