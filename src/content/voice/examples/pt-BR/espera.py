"""Espera adaptada: média do atraso e do desvio."""

U = 0.05  # peso do pacote mais novo
K = 4  # desvios de margem

# Atrasos de cada frase, em ms.
frases = {
    "calma": [62, 70, 65, 81, 60, 74, 68, 77] * 5,
    "ruim": [185, 240, 190, 225, 181, 205] * 7,
    "ainda ruim": [188, 236, 192, 221, 183] * 8,
    "calma de novo": [64, 71, 60, 79, 66, 73] * 7,
    "calma, enfim": [61, 75, 69, 62, 80, 67] * 7,
}

media, desvio = 70.0, 10.0
for nome, atrasos in frases.items():
    espera = None
    a_tempo = 0
    for atraso in atrasos:
        media = (1 - U) * media + U * atraso
        diferenca = abs(atraso - media)
        desvio = (1 - U) * desvio + U * diferenca
        if espera is None:  # Só no início dela.
            espera = media + K * desvio
        a_tempo += atraso <= espera
    parte = 100 * a_tempo / len(atrasos)
    print(f"{nome:14}{espera:3.0f} ms,", end=" ")
    print(f"{parte:.0f}% ouvido")
# calma         109 ms, 100% ouvido
# ruim          121 ms, 0% ouvido
# ainda ruim    318 ms, 100% ouvido
# calma de novo 298 ms, 100% ouvido
# calma, enfim  219 ms, 100% ouvido
