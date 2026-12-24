"""In which order is a group decoded?"""
GROUP = "IBBPBBPBBPBP"


def needs(n):
    """Frames that frame n depends on."""
    if GROUP[n] == "I":
        return []
    sides = [
        [i for i in range(n) if GROUP[i] != "B"][-1]
    ]
    if GROUP[n] == "B":
        sides.append(next(
            i for i in range(n, len(GROUP))
            if GROUP[i] != "B"
        ))
    return sides


order = []


def decode(n):
    if n in order:
        return
    for other in needs(n):
        decode(other)
    order.append(n)


for n in range(len(GROUP)):
    decode(n)


def ruined_by(lost):
    bad = {lost}
    for n in order:
        if bad & set(needs(n)):
            bad.add(n)
    return len(bad)


print("show:", *range(1, len(GROUP) + 1))
print("decode:", *(n + 1 for n in order))
for n in (0, 3, 1):
    print(f"without {n + 1} ({GROUP[n]}):",
          "ruins", ruined_by(n))
# show: 1 2 3 4 5 6 7 8 9 10 11 12
# decode: 1 4 2 3 7 5 6 10 8 9 12 11
# without 1 (I): ruins 12
# without 4 (P): ruins 11
# without 2 (B): ruins 1
