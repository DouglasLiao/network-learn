"""The RTP header and its weight in each packet."""
import struct

HEADERS = {"RTP": 12, "UDP": 8, "IPv4": 20}


def packet(number, time, sound, kind=0, source=0xCAFE):
    version = 2 << 6
    header = struct.pack(
        "!BBHII", version, kind, number, time, source
    )
    return header + sound


def read(data):
    _, kind, number, time, _ = struct.unpack(
        "!BBHII", data[:12]
    )
    return kind & 0x7F, number, time


# G.711: 8000 samples per second, 1 byte each.
sound = bytes(160)  # 20 ms
for n in (0, 1, 3):  # Packet 2 was lost.
    print(read(packet(n, n * 160, sound)))
# (0, 0, 0)
# (0, 1, 160)
# (0, 3, 480)

for name, rate in (("G.711", 64), ("G.729", 8)):
    useful = rate * 20 // 8  # bytes in 20 ms
    total = useful + sum(HEADERS.values())
    band = total * 8 / 20
    print(name, total, "bytes,", band, "kb/s")
# G.711 200 bytes, 80.0 kb/s
# G.729 60 bytes, 24.0 kb/s
