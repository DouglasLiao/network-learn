"""Em que ordem um grupo é decodificado?"""
GRUPO = "IBBPBBPBBPBP"


def precisa(n):
    """Quadros de que o quadro n depende."""
    if GRUPO[n] == "I":
        return []
    lados = [
        [i for i in range(n) if GRUPO[i] != "B"][-1]
    ]
    if GRUPO[n] == "B":
        lados.append(next(
            i for i in range(n, len(GRUPO))
            if GRUPO[i] != "B"
        ))
    return lados


ordem = []


def decodifica(n):
    if n in ordem:
        return
    for outro in precisa(n):
        decodifica(outro)
    ordem.append(n)


for n in range(len(GRUPO)):
    decodifica(n)


def estraga(perdido):
    ruins = {perdido}
    for n in ordem:
        if ruins & set(precisa(n)):
            ruins.add(n)
    return len(ruins)


print("mostrar:", *range(1, len(GRUPO) + 1))
print("decodificar:", *(n + 1 for n in ordem))
for n in (0, 3, 1):
    print(f"sem o {n + 1} ({GRUPO[n]}):",
          "estraga", estraga(n))
# mostrar: 1 2 3 4 5 6 7 8 9 10 11 12
# decodificar: 1 4 2 3 7 5 6 10 8 9 12 11
# sem o 1 (I): estraga 12
# sem o 4 (P): estraga 11
# sem o 2 (B): estraga 1
