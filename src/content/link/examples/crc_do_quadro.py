"""Mostra que um bit trocado muda o CRC."""

from zlib import crc32

DADOS = b"GET / HTTP/1.1"


def trocar_bit(dados, posicao):
    """Devolve uma cópia com um bit trocado."""
    copia = bytearray(dados)
    copia[posicao] ^= 0b00000001
    return bytes(copia)


def main():
    fcs = crc32(DADOS)
    recebido = trocar_bit(DADOS, posicao=4)

    print(crc32(DADOS) == fcs)  # True
    print(crc32(recebido) == fcs)  # False
    print(recebido.decode())  # GET . HTTP/1.1


if __name__ == "__main__":
    main()
