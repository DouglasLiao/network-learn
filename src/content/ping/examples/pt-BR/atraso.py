"""De que é feito o tempo de um ping?"""

FIBRA = 200_000   # km/s
VACUO = 299_792
ALTURA = 35_786   # satélite geoestacionário


def ping(km, velocidade, taxa, tamanho=84):
    """Ida e volta, em ms, por um só enlace."""
    viagem = km / velocidade
    saida = tamanho * 8 / taxa
    return 2 * (viagem + saida) * 1000


def main():
    casos = [
        ("10 Mb/s", 1000, FIBRA, 10e6),
        ("1 Gb/s", 1000, FIBRA, 1e9),
        ("56 kb/s", 1000, FIBRA, 56e3),
        ("satélite", 2 * ALTURA, VACUO, 10e6),
    ]
    for nome, *caso in casos:
        print(f"{nome:9}{ping(*caso):7.2f} ms")
    # 10 Mb/s    10.13 ms
    # 1 Gb/s     10.00 ms
    # 56 kb/s    34.00 ms
    # satélite  477.61 ms


if __name__ == "__main__":
    main()
