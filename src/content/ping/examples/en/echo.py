"""Answers an ICMP echo request."""
import struct

# type, code, checksum, id, sequence
HEADER = struct.Struct("!BBHHH")


def checksum(data):
    """16-bit sum, inverted."""
    total = 0
    for i in range(0, len(data), 2):
        total += (data[i] << 8) | data[i + 1]
    while total > 0xFFFF:
        total = (total & 0xFFFF) + (total >> 16)
    return ~total & 0xFFFF


def echo(kind, ident, seq, data):
    fields = (ident, seq)
    zeroed = HEADER.pack(
        kind, 0, 0, *fields
    )
    check = checksum(zeroed + data)
    return HEADER.pack(
        kind, 0, check, *fields
    ) + data


def answer(request):
    _, _, _, ident, seq = (
        HEADER.unpack_from(request)
    )
    data = request[HEADER.size:]
    return echo(0, ident, seq, data)


def main():
    text = b"abcdefghijklmnop"
    request = echo(8, 0x1C2A, 3, text)
    reply = answer(request)

    print(request[:8].hex(" ", 2))
    # 0800 9887 1c2a 0003
    print(reply[:8].hex(" ", 2))
    # 0000 a087 1c2a 0003
    print(checksum(reply))  # 0, intact


if __name__ == "__main__":
    main()
