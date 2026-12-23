"""Checksum de um cabeçalho IPv4."""

# Os bytes 10 e 11, do checksum, são zero.
CABECALHO = bytes.fromhex(
    "4500 0073 0000 4000 4011 0000"
    "c0a8 0001 c0a8 00c7"
)
CAMPO = slice(10, 12)


def checksum(dados):
    """Soma de 16 bits, invertida (RFC 1071)."""
    soma = 0
    for i in range(0, len(dados), 2):
        soma += (dados[i] << 8) | dados[i + 1]
    while soma > 0xFFFF:
        soma = (soma & 0xFFFF) + (soma >> 16)
    return ~soma & 0xFFFF


def preencher(cabecalho, valor):
    pronto = bytearray(cabecalho)
    pronto[CAMPO] = valor.to_bytes(2, "big")
    return bytes(pronto)


def main():
    valor = checksum(CABECALHO)
    print(hex(valor))  # 0xb861

    pronto = preencher(CABECALHO, valor)
    print(checksum(pronto))  # 0, está íntegro


if __name__ == "__main__":
    main()
