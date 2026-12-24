"""Uma pergunta STUN e a leitura da resposta."""
import ipaddress
import struct

MARCA = 0x2112A442  # Igual em toda mensagem STUN.
PEDIDO, RESPOSTA = 0x0001, 0x0101
ENDERECO = 0x0020  # XOR-MAPPED-ADDRESS


def pergunta(codigo):
    # Tipo, tamanho dos atributos, marca e código.
    topo = struct.pack("!HHI", PEDIDO, 0, MARCA)
    return topo + codigo


def responde(pedido, ip, porta):
    """O servidor diz de onde viu o pedido vir."""
    codigo = pedido[8:20]
    numero = int(ipaddress.IPv4Address(ip))
    valor = struct.pack(
        "!BBHI",
        0,
        1,  # IPv4
        porta ^ (MARCA >> 16),
        numero ^ MARCA,
    )
    corpo = struct.pack("!HH", ENDERECO, 8) + valor
    topo = struct.pack("!HHI", RESPOSTA, 12, MARCA)
    return topo + codigo + corpo


def le(resposta):
    _, _, porta, ip = struct.unpack(
        "!BBHI", resposta[24:32]
    )
    porta ^= MARCA >> 16
    visto = ipaddress.IPv4Address(ip ^ MARCA)
    return f"{visto}:{porta}"


pedido = pergunta(b"doze bytes!!")
print(len(pedido), "bytes")
print(pedido.hex(" ", 4))
# O roteador trocou o endereço no caminho.
resposta = responde(pedido, "192.0.2.10", 61001)
print("O mundo me vê em", le(resposta))
# 20 bytes
# 00010000 2112a442 646f7a65 20627974 65732121
# O mundo me vê em 192.0.2.10:61001
