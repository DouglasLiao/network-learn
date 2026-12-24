"""Shannon's limit for two channels."""

from math import log2


def limit(band_hz, signal_noise_db):
    """Most bits per second without errors."""
    ratio = 10 ** (signal_noise_db / 10)
    return band_hz * log2(1 + ratio)


def main():
    phone = limit(3_100, signal_noise_db=35)
    wifi = limit(20e6, signal_noise_db=25)

    print(f"{phone / 1e3:.0f} kb/s")  # 36 kb/s
    print(f"{wifi / 1e6:.0f} Mb/s")  # 166 Mb/s


if __name__ == "__main__":
    main()
