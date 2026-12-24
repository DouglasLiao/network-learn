"""Which films explain the sizes seen?"""
CATALOG = {  # Segments of 4 s, in kB.
    "lighthouse": [1200, 2600, 3400, 1500, 1900],
    "train": [1200, 2700, 3300, 1600, 3500],
    "cat": [1200, 1400, 2000, 3700, 1500],
}


def pad(size, block):
    """Up to the next multiple of the block."""
    return -(-size // block) * block


def suspects(seen, block):
    return [
        film
        for film, segments in CATALOG.items()
        if all(
            pad(segment, block) == size
            for segment, size in zip(segments, seen)
        )
    ]


total = sum(map(sum, CATALOG.values()))
for block in (1, 1000, 4000):
    secret = CATALOG["lighthouse"]
    network = [pad(segment, block) for segment in secret]
    padded = sum(
        pad(segment, block)
        for segments in CATALOG.values()
        for segment in segments
    )
    extra = padded / total - 1
    print(f"{block} kB block: +{extra:.0%}")
    for n in (1, 2, 5):
        names = suspects(network[:n], block)
        print(f"  {n} seen:", *names)
# 1 kB block: +0%
#   1 seen: lighthouse train cat
#   2 seen: lighthouse
#   5 seen: lighthouse
# 1000 kB block: +22%
#   1 seen: lighthouse train cat
#   2 seen: lighthouse train
#   5 seen: lighthouse
# 4000 kB block: +83%
#   1 seen: lighthouse train cat
#   2 seen: lighthouse train cat
#   5 seen: lighthouse train cat
