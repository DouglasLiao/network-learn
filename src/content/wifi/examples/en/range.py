"""From the signal to the speed, in 2.4 and 5 GHz."""
from math import log10

# name: (MHz, width, dB per wall,
#        data subcarriers)
BANDS = {
    "2.4 GHz": (2437, 20, 5, 52),
    "5 GHz": (5210, 80, 10, 234),
}
# (least dB above noise, bits, coding)
MODULATIONS = [
    (2, 1, 1 / 2), (5, 2, 1 / 2),
    (9, 2, 3 / 4), (11, 4, 1 / 2),
    (15, 4, 3 / 4), (18, 6, 2 / 3),
    (20, 6, 3 / 4), (25, 6, 5 / 6),
    (29, 8, 3 / 4),
]


def speed(band, meters, walls):
    mhz, width, loss, data = BANDS[band]
    signal = 20 - (20 * log10(mhz) - 27.55)
    signal -= 30 * log10(meters)
    signal -= loss * walls
    noise = -168 + 10 * log10(width * 1e6)
    mbps = 0
    for least, bits, coding in MODULATIONS:
        if signal - noise >= least:
            mbps = bits * coding * data / 4
    return f"{signal:.0f} dBm, {mbps:.0f} Mb/s"


for place in ((3, 0), (6, 1), (12, 4)):
    print("%d m, %d wall(s)" % place)
    for band in BANDS:
        print(" ", band, speed(band, *place))
