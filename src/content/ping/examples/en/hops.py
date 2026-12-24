"""How many routers are on the path?"""

# TTLs that systems start with
INITIAL = (64, 128, 255)


def hops(ttl):
    """The initial TTL is the smallest that fits."""
    initial = min(
        n for n in INITIAL if n >= ttl
    )
    return initial - ttl


def main():
    for ttl in (60, 117, 249):
        print(ttl, "->", hops(ttl))
    # 60 -> 4
    # 117 -> 11
    # 249 -> 6


if __name__ == "__main__":
    main()
