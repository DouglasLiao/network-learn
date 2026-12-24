"""Uma queda da rede, vista por um e dois TCPs."""

ESPERA = 1.0  # Segundos até o primeiro reenvio.


def tentativas(queda):
    """Horas em que um TCP manda a mesma parte."""
    horas, agora, espera = [0.0], 0.0, ESPERA
    while agora < queda:
        agora += espera
        horas.append(agora)
        espera *= 2  # Cada demora dobra a próxima.
    return horas


for queda in (0.5, 2, 5, 12):
    # Os dois TCPs insistem nas mesmas horas. Só a
    # última tentativa encontra a rede de volta.
    horas = tentativas(queda)
    fim = horas[-1]
    # Sobre UDP, o que saiu na queda se perdeu.
    udp = sum(hora >= queda for hora in horas)
    # Sobre TCP, tudo ficou na fila do túnel.
    tcp = len(horas)
    print(f"Queda de {queda} s, volta em {fim:g} s")
    print("  cópias que chegam sobre UDP:", udp)
    print("  cópias que chegam sobre TCP:", tcp)
# Queda de 0.5 s, volta em 1 s
#   cópias que chegam sobre UDP: 1
#   cópias que chegam sobre TCP: 2
# Queda de 2 s, volta em 3 s
#   cópias que chegam sobre UDP: 1
#   cópias que chegam sobre TCP: 3
# Queda de 5 s, volta em 7 s
#   cópias que chegam sobre UDP: 1
#   cópias que chegam sobre TCP: 4
# Queda de 12 s, volta em 15 s
#   cópias que chegam sobre UDP: 1
#   cópias que chegam sobre TCP: 5
