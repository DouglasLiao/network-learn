"""Traceroute sobre uma rota simulada."""

ROTA = ["A", "B", "D", "E", "G", "servidor"]


def enviar(ttl):
    """Devolve quem respondeu e o motivo."""
    for no in ROTA[:-1]:
        ttl -= 1
        if ttl == 0:
            return no, "tempo excedido"
    return ROTA[-1], "chegou"


def main():
    for ttl in range(1, 9):
        quem, motivo = enviar(ttl)
        print(f"TTL {ttl}: {quem}, {motivo}")
        if motivo == "chegou":
            break


if __name__ == "__main__":
    main()

# TTL 1: A, tempo excedido
# TTL 2: B, tempo excedido
# TTL 3: D, tempo excedido
# TTL 4: E, tempo excedido
# TTL 5: G, tempo excedido
# TTL 6: servidor, chegou
