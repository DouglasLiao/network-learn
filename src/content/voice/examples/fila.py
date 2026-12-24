"""Voz e download na mesma saída de 1 Mb/s."""
import heapq

TAXA = 1000  # kb/s, ou bits por milissegundo


def maior_espera(prioridade):
    # Chegada em ms, bytes e quem é.
    horas = range(0, 200, 20)
    voz = [(t, 200, "voz") for t in horas]
    baixa = [(50, 1500, "download")] * 10
    chegam = sorted(voz + baixa)
    fila, agora, ordem, pior = [], 0, 0, 0
    while chegam or fila:
        if not fila:
            agora = max(agora, chegam[0][0])
        while chegam and chegam[0][0] <= agora:
            t, tamanho, quem = chegam.pop(0)
            classe = 0
            if prioridade and quem != "voz":
                classe = 1
            item = (classe, ordem, t, tamanho, quem)
            heapq.heappush(fila, item)
            ordem += 1
        _, _, t, tamanho, quem = heapq.heappop(fila)
        if quem == "voz":
            pior = max(pior, agora - t)
        # Quem começou a sair vai até o fim.
        agora += tamanho * 8 / TAXA
    return round(pior, 1)


print("fila única: ", maior_espera(False), "ms")
print("voz primeiro:", maior_espera(True), "ms")
for taxa in (512, 1000, 10_000):
    ms = 1500 * 8 / taxa
    print(f"1500 bytes a {taxa} kb/s: {ms:.1f} ms")
# fila única:  110.0 ms
# voz primeiro: 7.6 ms
# 1500 bytes a 512 kb/s: 23.4 ms
# 1500 bytes a 1000 kb/s: 12.0 ms
# 1500 bytes a 10000 kb/s: 1.2 ms
