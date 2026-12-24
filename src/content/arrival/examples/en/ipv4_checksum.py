"""Checksum of an IPv4 header."""

# Bytes 10 and 11, the checksum, are zero.
HEADER = bytes.fromhex(
    "4500 0073 0000 4000 4011 0000"
    "c0a8 0001 c0a8 00c7"
)
FIELD = slice(10, 12)


def checksum(data):
    """Inverted 16-bit sum (RFC 1071)."""
    total = 0
    for i in range(0, len(data), 2):
        total += (data[i] << 8) | data[i + 1]
    while total > 0xFFFF:
        total = (total & 0xFFFF) + (total >> 16)
    return ~total & 0xFFFF


def fill(header, value):
    done = bytearray(header)
    done[FIELD] = value.to_bytes(2, "big")
    return bytes(done)


def main():
    value = checksum(HEADER)
    print(hex(value))  # 0xb861

    done = fill(HEADER, value)
    print(checksum(done))  # 0, it is intact


if __name__ == "__main__":
    main()
