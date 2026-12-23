"""Dois computadores colidem e sorteiam."""

from random import Random

UNIDADE = 51.2  # µs, a 10 Mb/s


def disputar(sorteio):
    """Sorteia até os números diferirem."""
    for colisao in range(1, 17):
        maior = 2 ** min(colisao, 10) - 1
        a = sorteio.randint(0, maior)
        d = sorteio.randint(0, maior)
        print(f"{colisao}ª, 0 a {maior}: A={a} D={d}")
        if a != d:
            return min(a, d) * UNIDADE
    return None  # desistiram


def main():
    espera = disputar(Random(9))
    print(f"O primeiro espera {espera} µs")


if __name__ == "__main__":
    main()

# 1ª, 0 a 1: A=1 D=1
# 2ª, 0 a 3: A=2 D=1
# O primeiro espera 51.2 µs
