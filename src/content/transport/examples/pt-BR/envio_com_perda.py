"""Envia segmentos e perde um."""

SEGMENTOS = 6
PERDIDO = 2
ACKS_REPETIDOS = 3


class Destinatario:
    def __init__(self):
        self.esperado = 1
        self.guardados = set()

    def receber(self, segmento):
        """Guarda e devolve o ACK."""
        self.guardados.add(segmento)
        while self.esperado in self.guardados:
            self.guardados.remove(self.esperado)
            self.esperado += 1
        return self.esperado


def mostrar(envio, ack, destinatario):
    guardados = sorted(destinatario.guardados)
    print(f"{envio}: ACK {ack}, guarda {guardados}")


def main():
    destinatario = Destinatario()
    ultimo_ack, repetidos = 1, 0

    for segmento in range(1, SEGMENTOS + 1):
        if segmento == PERDIDO:
            print(f"{segmento}: perdido")
            continue
        ack = destinatario.receber(segmento)
        mostrar(segmento, ack, destinatario)
        repetidos += ack == ultimo_ack
        ultimo_ack = ack

    if repetidos >= ACKS_REPETIDOS:
        ack = destinatario.receber(ultimo_ack)
        mostrar(f"{ultimo_ack} de novo", ack,
                destinatario)


if __name__ == "__main__":
    main()

# 1: ACK 2, guarda []
# 2: perdido
# 3: ACK 2, guarda [3]
# 4: ACK 2, guarda [3, 4]
# 5: ACK 2, guarda [3, 4, 5]
# 6: ACK 2, guarda [3, 4, 5, 6]
# 2 de novo: ACK 7, guarda []
