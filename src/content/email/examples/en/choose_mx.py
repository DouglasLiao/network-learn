"""In which order to try the servers."""
import random

MX = {
    "loja.example": [
        (20, "correio2.loja.example"),
        (10, "correio1.loja.example"),
    ],
    "banca.example": [
        (10, "a.banca.example"),
        (10, "b.banca.example"),
    ],
    "blog.example": [],
}


def order(domain):
    records = MX[domain]
    if not records:
        # Without MX, the domain's address is used.
        return [domain]
    # Between equals, luck decides.
    draw = [(p, random.random(), s)
            for p, s in records]
    return [s for _, _, s in sorted(draw)]


def deliver(domain, down=()):
    for server in order(domain):
        if server not in down:
            return server
    return "queue"


def main():
    print(deliver("loja.example"))
    # correio1.loja.example
    print(deliver("loja.example",
                  {"correio1.loja.example"}))
    # correio2.loja.example
    print(deliver("blog.example"))
    # blog.example
    print(deliver("blog.example", {"blog.example"}))
    # queue

    random.seed(1)
    results = [deliver("banca.example")
               for _ in range(1000)]
    print(results.count("a.banca.example"))
    # 527


if __name__ == "__main__":
    main()
