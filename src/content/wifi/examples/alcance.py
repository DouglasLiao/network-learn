"""Do sinal à velocidade, em 2,4 e 5 GHz."""
from math import log10

# nome: (MHz, largura, dB por parede,
#        subportadoras de dados)
FAIXAS = {
    "2,4 GHz": (2437, 20, 5, 52),
    "5 GHz": (5210, 80, 10, 234),
}
# (sobra mínima em dB, bits, código)
MODULACOES = [
    (2, 1, 1 / 2), (5, 2, 1 / 2),
    (9, 2, 3 / 4), (11, 4, 1 / 2),
    (15, 4, 3 / 4), (18, 6, 2 / 3),
    (20, 6, 3 / 4), (25, 6, 5 / 6),
    (29, 8, 3 / 4),
]


def velocidade(faixa, metros, paredes):
    mhz, largura, perda, dados = FAIXAS[faixa]
    sinal = 20 - (20 * log10(mhz) - 27.55)
    sinal -= 30 * log10(metros)
    sinal -= perda * paredes
    ruido = -168 + 10 * log10(largura * 1e6)
    mbps = 0
    for minimo, bits, codigo in MODULACOES:
        if sinal - ruido >= minimo:
            mbps = bits * codigo * dados / 4
    return f"{sinal:.0f} dBm, {mbps:.0f} Mb/s"


for lugar in ((3, 0), (6, 1), (12, 4)):
    print("%d m, %d parede(s)" % lugar)
    for faixa in FAIXAS:
        print(" ", faixa, velocidade(faixa, *lugar))
