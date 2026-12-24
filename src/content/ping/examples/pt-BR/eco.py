"""Responde a um pedido de eco ICMP."""
import struct

# tipo, código, soma, id, sequência
CABECALHO = struct.Struct("!BBHHH")


def checksum(dados):
    """Soma de 16 bits, invertida."""
    soma = 0
    for i in range(0, len(dados), 2):
        soma += (dados[i] << 8) | dados[i + 1]
    while soma > 0xFFFF:
        soma = (soma & 0xFFFF) + (soma >> 16)
    return ~soma & 0xFFFF


def eco(tipo, ident, seq, dados):
    campos = (ident, seq)
    zerado = CABECALHO.pack(
        tipo, 0, 0, *campos
    )
    soma = checksum(zerado + dados)
    return CABECALHO.pack(
        tipo, 0, soma, *campos
    ) + dados


def responder(pedido):
    _, _, _, ident, seq = (
        CABECALHO.unpack_from(pedido)
    )
    dados = pedido[CABECALHO.size:]
    return eco(0, ident, seq, dados)


def main():
    texto = b"abcdefghijklmnop"
    pedido = eco(8, 0x1C2A, 3, texto)
    resposta = responder(pedido)

    print(pedido[:8].hex(" ", 2))
    # 0800 9887 1c2a 0003
    print(resposta[:8].hex(" ", 2))
    # 0000 a087 1c2a 0003
    print(checksum(resposta))  # 0, íntegra


if __name__ == "__main__":
    main()
