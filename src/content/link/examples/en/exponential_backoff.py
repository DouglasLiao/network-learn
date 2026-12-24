"""Two computers collide and draw numbers."""

from random import Random

SLOT = 51.2  # µs, at 10 Mb/s


def compete(draw):
    """Draws until the numbers differ."""
    for collision in range(1, 17):
        highest = 2 ** min(collision, 10) - 1
        a = draw.randint(0, highest)
        d = draw.randint(0, highest)
        print(f"#{collision}, 0 to {highest}: A={a} D={d}")
        if a != d:
            return min(a, d) * SLOT
    return None  # they gave up


def main():
    wait = compete(Random(9))
    print(f"The first one waits {wait} µs")


if __name__ == "__main__":
    main()

# #1, 0 to 1: A=1 D=1
# #2, 0 to 3: A=2 D=1
# The first one waits 51.2 µs
