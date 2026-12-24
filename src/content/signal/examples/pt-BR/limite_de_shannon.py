"""Limite de Shannon de dois canais."""

from math import log2


def limite(banda_hz, sinal_ruido_db):
    """Máximo de bits por segundo sem erros."""
    razao = 10 ** (sinal_ruido_db / 10)
    return banda_hz * log2(1 + razao)


def main():
    telefone = limite(3_100, sinal_ruido_db=35)
    wifi = limite(20e6, sinal_ruido_db=25)

    print(f"{telefone / 1e3:.0f} kb/s")  # 36 kb/s
    print(f"{wifi / 1e6:.0f} Mb/s")  # 166 Mb/s


if __name__ == "__main__":
    main()
