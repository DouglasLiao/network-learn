"""A CDN copy with room for two films."""
from collections import OrderedDict

# In ms, from the resolver to each copy.
ROUND_TRIP = {
    "provider": {"city": 10, "abroad": 200},
    "distant": {"city": 200, "abroad": 10},
}


def choose(resolver):
    """The CDN's DNS only sees the resolver."""
    times = ROUND_TRIP[resolver]
    return min(times, key=times.get)


class Copy:
    def __init__(self, space):
        self.space = space
        self.films = OrderedDict()

    def deliver(self, film):
        if film in self.films:
            self.films.move_to_end(film)
            return "already here"
        self.films[film] = True  # From the origin.
        if len(self.films) <= self.space:
            return "fetched from the origin"
        old, _ = self.films.popitem(last=False)
        return f"fetched from the origin, dropped {old}"


for resolver in ROUND_TRIP:
    print(resolver, "->", choose(resolver))

copy = Copy(space=2)
for film in ("lighthouse", "train", "lighthouse", "cat"):
    print(f"{film}: {copy.deliver(film)}")
# provider -> city
# distant -> abroad
# lighthouse: fetched from the origin
# train: fetched from the origin
# lighthouse: already here
# cat: fetched from the origin, dropped train
