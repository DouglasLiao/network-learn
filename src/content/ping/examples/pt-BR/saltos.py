"""Quantos roteadores há no caminho?"""

# TTLs com que os sistemas começam
INICIAIS = (64, 128, 255)


def saltos(ttl):
    """O TTL inicial é o menor que serve."""
    inicial = min(
        n for n in INICIAIS if n >= ttl
    )
    return inicial - ttl


def main():
    for ttl in (60, 117, 249):
        print(ttl, "->", saltos(ttl))
    # 60 -> 4
    # 117 -> 11
    # 249 -> 6


if __name__ == "__main__":
    main()
