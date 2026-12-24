"""O cabeçalho RTP e o peso dele em cada pacote."""
import struct

CABECALHOS = {"RTP": 12, "UDP": 8, "IPv4": 20}


def pacote(numero, hora, som, tipo=0, fonte=0xCAFE):
    versao = 2 << 6
    cabecalho = struct.pack(
        "!BBHII", versao, tipo, numero, hora, fonte
    )
    return cabecalho + som


def le(dados):
    _, tipo, numero, hora, _ = struct.unpack(
        "!BBHII", dados[:12]
    )
    return tipo & 0x7F, numero, hora


# G.711: 8000 amostras por segundo, 1 byte cada.
som = bytes(160)  # 20 ms
for n in (0, 1, 3):  # O pacote 2 se perdeu.
    print(le(pacote(n, n * 160, som)))
# (0, 0, 0)
# (0, 1, 160)
# (0, 3, 480)

for nome, taxa in (("G.711", 64), ("G.729", 8)):
    util = taxa * 20 // 8  # bytes em 20 ms
    total = util + sum(CABECALHOS.values())
    banda = total * 8 / 20
    print(nome, total, "bytes,", banda, "kb/s")
# G.711 200 bytes, 80.0 kb/s
# G.729 60 bytes, 24.0 kb/s
