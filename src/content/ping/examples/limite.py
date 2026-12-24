"""Um balde de fichas segura a inundação."""


def passam(chegadas, por_segundo=10, balde=5):
    """Quantos pedidos entram?"""
    fichas, antes, total = balde, 0.0, 0
    for agora in chegadas:
        # o balde enche com o tempo
        fichas += (agora - antes) * por_segundo
        fichas = min(balde, fichas)
        antes = agora
        if fichas >= 1:
            fichas -= 1
            total += 1
    return total


def main():
    comum = [float(i) for i in range(10)]
    ataque = [i / 1000 for i in range(1000)]
    print(passam(comum), "de", len(comum))
    # 10 de 10
    print(passam(ataque), "de", len(ataque))
    # 14 de 1000


if __name__ == "__main__":
    main()
