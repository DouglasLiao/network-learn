"""Shows that one flipped bit changes the CRC."""

from zlib import crc32

DATA = b"GET / HTTP/1.1"


def flip_bit(data, position):
    """Returns a copy with one bit flipped."""
    copy = bytearray(data)
    copy[position] ^= 0b00000001
    return bytes(copy)


def main():
    fcs = crc32(DATA)
    received = flip_bit(DATA, position=4)

    print(crc32(DATA) == fcs)  # True
    print(crc32(received) == fcs)  # False
    print(received.decode())  # GET . HTTP/1.1


if __name__ == "__main__":
    main()
