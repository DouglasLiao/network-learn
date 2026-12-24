"""Que filmes explicam os tamanhos vistos?"""
CATALOGO = {  # Partes de 4 s, em kB.
    "farol": [1200, 2600, 3400, 1500, 1900],
    "trem": [1200, 2700, 3300, 1600, 3500],
    "gato": [1200, 1400, 2000, 3700, 1500],
}


def enche(tamanho, bloco):
    """Sobe até o próximo múltiplo do bloco."""
    return -(-tamanho // bloco) * bloco


def suspeitos(vistos, bloco):
    return [
        filme
        for filme, partes in CATALOGO.items()
        if all(
            enche(parte, bloco) == visto
            for parte, visto in zip(partes, vistos)
        )
    ]


total = sum(map(sum, CATALOGO.values()))
for bloco in (1, 1000, 4000):
    farol = CATALOGO["farol"]
    rede = [enche(parte, bloco) for parte in farol]
    cheio = sum(
        enche(parte, bloco)
        for partes in CATALOGO.values()
        for parte in partes
    )
    a_mais = cheio / total - 1
    print(f"bloco de {bloco} kB: +{a_mais:.0%}")
    for n in (1, 2, 5):
        nomes = suspeitos(rede[:n], bloco)
        print(f"  {n} vistas:", *nomes)
# bloco de 1 kB: +0%
#   1 vistas: farol trem gato
#   2 vistas: farol
#   5 vistas: farol
# bloco de 1000 kB: +22%
#   1 vistas: farol trem gato
#   2 vistas: farol trem
#   5 vistas: farol
# bloco de 4000 kB: +83%
#   1 vistas: farol trem gato
#   2 vistas: farol trem gato
#   5 vistas: farol trem gato
