"""What is the time of a ping made of?"""

FIBER = 200_000   # km/s
VACUUM = 299_792
HEIGHT = 35_786   # geostationary satellite


def ping(km, speed, rate, size=84):
    """Round trip, in ms, over a single link."""
    travel = km / speed
    sending = size * 8 / rate
    return 2 * (travel + sending) * 1000


def main():
    cases = [
        ("10 Mb/s", 1000, FIBER, 10e6),
        ("1 Gb/s", 1000, FIBER, 1e9),
        ("56 kb/s", 1000, FIBER, 56e3),
        ("satellite", 2 * HEIGHT, VACUUM, 10e6),
    ]
    for name, *case in cases:
        print(f"{name:10}{ping(*case):7.2f} ms")
    # 10 Mb/s     10.13 ms
    # 1 Gb/s      10.00 ms
    # 56 kb/s     34.00 ms
    # satellite  477.61 ms


if __name__ == "__main__":
    main()
