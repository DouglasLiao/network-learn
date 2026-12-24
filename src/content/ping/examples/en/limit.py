"""A token bucket holds back the flood."""


def admitted(arrivals, per_second=10, bucket=5):
    """How many requests get in?"""
    tokens, before, total = bucket, 0.0, 0
    for now in arrivals:
        # the bucket fills up with time
        tokens += (now - before) * per_second
        tokens = min(bucket, tokens)
        before = now
        if tokens >= 1:
            tokens -= 1
            total += 1
    return total


def main():
    ordinary = [float(i) for i in range(10)]
    attack = [i / 1000 for i in range(1000)]
    print(admitted(ordinary), "of", len(ordinary))
    # 10 of 10
    print(admitted(attack), "of", len(attack))
    # 14 of 1000


if __name__ == "__main__":
    main()
